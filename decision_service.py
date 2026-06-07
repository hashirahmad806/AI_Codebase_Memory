"""
Decision service — orchestrates SQLite persistence + ChromaDB vector storage.

Every write operation keeps both stores in sync:
  CREATE  → INSERT into SQLite → embed → upsert into Chroma
  UPDATE  → UPDATE in SQLite  → re-embed → upsert into Chroma
  DELETE  → DELETE from SQLite → delete from Chroma
"""
import logging
from datetime import datetime, timedelta, timezone
from typing import Optional
from sqlalchemy import select, delete, func, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.decision import Decision
from app.models.schemas import (
    DecisionCreate, DecisionUpdate, DecisionResponse,
    SearchResult, DashboardResponse, CategoryCount, TagCount,
    TimelineItem, TimelineResponse,
)
from app.services.embedding_service import get_embedder, build_decision_text
from app.vector_store.chroma_store import get_vector_store

logger = logging.getLogger(__name__)


def _to_response(d: Decision) -> DecisionResponse:
    return DecisionResponse(
        id=d.id,
        title=d.title,
        category=d.category,
        decision=d.decision,
        reason=d.reason,
        alternatives=d.alternatives,
        tags=d.tags or [],
        author=d.author,
        source=d.source,
        created_at=d.created_at,
        updated_at=d.updated_at,
    )


async def create_decision(
    db: AsyncSession, data: DecisionCreate, source: str = "manual"
) -> DecisionResponse:
    decision = Decision(
        title=data.title,
        category=data.category,
        decision=data.decision,
        reason=data.reason,
        alternatives=data.alternatives,
        tags=data.tags,
        author=data.author,
        source=source,
    )
    db.add(decision)
    await db.commit()
    await db.refresh(decision)

    # Embed and store in Chroma
    _sync_to_chroma(decision)

    logger.info(f"Created decision: {decision.id} — {decision.title}")
    return _to_response(decision)


async def list_decisions(
    db: AsyncSession,
    skip: int = 0,
    limit: int = 50,
    category: Optional[str] = None,
    tag: Optional[str] = None,
    search: Optional[str] = None,
) -> tuple[list[DecisionResponse], int]:
    query = select(Decision)
    count_query = select(func.count()).select_from(Decision)

    if category:
        query = query.where(Decision.category == category)
        count_query = count_query.where(Decision.category == category)
    if tag:
        # JSON contains check (SQLite-compatible)
        query = query.where(Decision.tags.contains(tag))
        count_query = count_query.where(Decision.tags.contains(tag))
    if search:
        like = f"%{search}%"
        query = query.where(
            Decision.title.ilike(like) |
            Decision.decision.ilike(like) |
            Decision.reason.ilike(like)
        )
        count_query = count_query.where(
            Decision.title.ilike(like) |
            Decision.decision.ilike(like) |
            Decision.reason.ilike(like)
        )

    query = query.order_by(desc(Decision.created_at)).offset(skip).limit(limit)

    total_result = await db.execute(count_query)
    total = total_result.scalar()

    result = await db.execute(query)
    decisions = result.scalars().all()

    return [_to_response(d) for d in decisions], total


async def get_decision(db: AsyncSession, decision_id: str) -> Optional[DecisionResponse]:
    result = await db.execute(select(Decision).where(Decision.id == decision_id))
    decision = result.scalar_one_or_none()
    return _to_response(decision) if decision else None


async def update_decision(
    db: AsyncSession, decision_id: str, data: DecisionUpdate
) -> Optional[DecisionResponse]:
    result = await db.execute(select(Decision).where(Decision.id == decision_id))
    decision = result.scalar_one_or_none()
    if not decision:
        return None

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(decision, field, value)

    await db.commit()
    await db.refresh(decision)

    # Re-embed with updated content
    _sync_to_chroma(decision)

    logger.info(f"Updated decision: {decision.id}")
    return _to_response(decision)


async def delete_decision(db: AsyncSession, decision_id: str) -> bool:
    result = await db.execute(select(Decision).where(Decision.id == decision_id))
    decision = result.scalar_one_or_none()
    if not decision:
        return False

    await db.execute(delete(Decision).where(Decision.id == decision_id))
    await db.commit()

    # Remove from Chroma
    get_vector_store().delete(decision_id)

    logger.info(f"Deleted decision: {decision_id}")
    return True


async def semantic_search(
    db: AsyncSession,
    query: str,
    top_k: int = 5,
    category: Optional[str] = None,
) -> list[SearchResult]:
    embedder = get_embedder()
    query_embedding = embedder.embed(query)

    where = {"category": category} if category else None
    chroma_results = get_vector_store().query(query_embedding, top_k=top_k, where=where)

    if not chroma_results:
        return []

    # Fetch full records from SQLite
    ids = [r["id"] for r in chroma_results]
    result = await db.execute(select(Decision).where(Decision.id.in_(ids)))
    decisions_map = {d.id: d for d in result.scalars().all()}

    search_results = []
    for chroma_hit in chroma_results:
        decision = decisions_map.get(chroma_hit["id"])
        if not decision:
            continue
        score = chroma_hit["score"]
        relevance = "high" if score > 0.75 else "medium" if score > 0.5 else "low"
        search_results.append(
            SearchResult(
                decision=_to_response(decision),
                score=score,
                relevance=relevance,
            )
        )

    return search_results


async def get_dashboard(db: AsyncSession) -> DashboardResponse:
    now = datetime.now(timezone.utc)
    week_ago = now - timedelta(days=7)
    month_ago = now - timedelta(days=30)

    total = (await db.execute(select(func.count()).select_from(Decision))).scalar()

    # Categories
    cat_result = await db.execute(
        select(Decision.category, func.count(Decision.id).label("count"))
        .group_by(Decision.category)
        .order_by(desc("count"))
    )
    categories = [CategoryCount(category=r[0], count=r[1]) for r in cat_result]

    # Recent
    recent_result = await db.execute(
        select(Decision).order_by(desc(Decision.created_at)).limit(5)
    )
    recent = [_to_response(d) for d in recent_result.scalars()]

    # Tag counts (aggregate across all decisions)
    all_tags_result = await db.execute(select(Decision.tags))
    tag_counter: dict[str, int] = {}
    for (tags,) in all_tags_result:
        for t in (tags or []):
            tag_counter[t] = tag_counter.get(t, 0) + 1
    top_tags = [
        TagCount(tag=t, count=c)
        for t, c in sorted(tag_counter.items(), key=lambda x: -x[1])[:10]
    ]

    # This week / month counts
    week_count = (
        await db.execute(
            select(func.count()).select_from(Decision)
            .where(Decision.created_at >= week_ago)
        )
    ).scalar()
    month_count = (
        await db.execute(
            select(func.count()).select_from(Decision)
            .where(Decision.created_at >= month_ago)
        )
    ).scalar()

    return DashboardResponse(
        total_decisions=total,
        categories=categories,
        recent_decisions=recent,
        top_tags=top_tags,
        decisions_this_week=week_count,
        decisions_this_month=month_count,
    )


async def get_timeline(db: AsyncSession) -> TimelineResponse:
    result = await db.execute(select(Decision).order_by(desc(Decision.created_at)))
    decisions = result.scalars().all()

    # Group by date
    grouped: dict[str, list[DecisionResponse]] = {}
    for d in decisions:
        date_key = d.created_at.strftime("%Y-%m-%d")
        grouped.setdefault(date_key, []).append(_to_response(d))

    items = [
        TimelineItem(date=date, decisions=dec_list)
        for date, dec_list in sorted(grouped.items(), reverse=True)
    ]
    return TimelineResponse(items=items, total=len(decisions))


def _sync_to_chroma(decision: Decision) -> None:
    """Fire-and-forget: embed decision and upsert into Chroma."""
    try:
        embedder = get_embedder()
        text = build_decision_text({
            "title": decision.title,
            "category": decision.category,
            "decision": decision.decision,
            "reason": decision.reason or "",
            "alternatives": decision.alternatives or "",
            "tags": decision.tags or [],
        })
        embedding = embedder.embed(text)
        get_vector_store().upsert(
            decision_id=decision.id,
            embedding=embedding,
            metadata={
                "title": decision.title,
                "category": decision.category,
                "decision": decision.decision,
                "reason": decision.reason or "",
                "author": decision.author or "",
                "tags": ",".join(decision.tags or []),
                "created_at": decision.created_at.isoformat() if decision.created_at else "",
            },
        )
    except Exception as e:
        logger.error(f"Failed to sync decision {decision.id} to Chroma: {e}")
