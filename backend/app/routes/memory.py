from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.database import get_db
from app.models.schemas import (
    SearchRequest,
    SearchResponse,
    ChatRequest,
    ChatResponse,
    ExtractRequest,
    ExtractResponse,
    DashboardResponse,
    TimelineResponse,
    DecisionCreate,
)
from app.services import decision_service
from app.llm.llm_service import get_llm_service
from app.config import get_settings

router = APIRouter(tags=["memory"])
settings = get_settings()


@router.post("/search", response_model=SearchResponse)
async def search(data: SearchRequest, db: AsyncSession = Depends(get_db)):
    results = await decision_service.semantic_search(
        db, query=data.query, top_k=data.top_k, category=data.category
    )
    return SearchResponse(query=data.query, results=results, total=len(results))


@router.post("/chat", response_model=ChatResponse)
async def chat(data: ChatRequest, db: AsyncSession = Depends(get_db)):
    # Retrieve relevant decisions via semantic search
    search_results = await decision_service.semantic_search(
        db, query=data.question, top_k=settings.search_top_k
    )
    retrieved = [r.decision.model_dump() for r in search_results]

    llm = get_llm_service()
    try:
        answer = await llm.chat(
            question=data.question,
            retrieved_decisions=retrieved,
            history=[m.model_dump() for m in data.history],
        )
    except ValueError:
        # OpenAI not configured — graceful fallback using search results
        if not retrieved:
            answer = "No relevant decisions found in project memory."
        else:
            titles = "\n".join(
                f"• [{r.decision.category}] {r.decision.title}: {r.decision.decision}"
                for r in search_results
            )
            answer = (
                "AI chat requires an OpenAI API key. "
                "Here are the most relevant decisions:\n\n" + titles
            )

    return ChatResponse(
        answer=answer,
        sources=[r.decision for r in search_results],
        model=settings.openai_model,
    )


@router.post("/extract-memory", response_model=ExtractResponse)
async def extract_memory(
    data: ExtractRequest, db: AsyncSession = Depends(get_db)
):
    llm = get_llm_service()
    try:
        extracted_raw = await llm.extract_decisions(data.text)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    saved = []
    extracted_out = []

    for item in extracted_raw:
        try:
            create_data = DecisionCreate(
                title=item.get("title", "Untitled"),
                category=item.get("category", "Other"),
                decision=item.get("decision", ""),
                reason=item.get("reason"),
                alternatives=item.get("alternatives"),
                tags=item.get("tags", []),
                author=data.author,
            )
            decision = await decision_service.create_decision(
                db, create_data, source="extracted"
            )
            saved.append(decision)
            extracted_out.append(
                {
                    "title": create_data.title,
                    "category": create_data.category,
                    "decision": create_data.decision,
                    "reason": create_data.reason,
                    "alternatives": create_data.alternatives,
                    "tags": create_data.tags,
                }
            )
        except Exception:
            continue

    return ExtractResponse(extracted=extracted_out, saved=saved, count=len(saved))


@router.get("/dashboard", response_model=DashboardResponse)
async def dashboard(db: AsyncSession = Depends(get_db)):
    return await decision_service.get_dashboard(db)


@router.get("/timeline", response_model=TimelineResponse)
async def timeline(db: AsyncSession = Depends(get_db)):
    return await decision_service.get_timeline(db)
