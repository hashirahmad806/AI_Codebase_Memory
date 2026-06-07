from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.database import get_db
from app.models.schemas import (
    DecisionCreate,
    DecisionUpdate,
    DecisionResponse,
    DecisionListResponse,
    ExportResponse,
    ImportRequest,
)
from app.services import decision_service

router = APIRouter(prefix="/decisions", tags=["decisions"])


@router.post("", response_model=DecisionResponse, status_code=201)
async def create_decision(
    data: DecisionCreate, db: AsyncSession = Depends(get_db)
):
    return await decision_service.create_decision(db, data)


@router.get("", response_model=DecisionListResponse)
async def list_decisions(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    category: str | None = Query(None),
    tag: str | None = Query(None),
    search: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    decisions, total = await decision_service.list_decisions(
        db, skip=skip, limit=limit, category=category, tag=tag, search=search
    )
    return DecisionListResponse(
        decisions=decisions, total=total, skip=skip, limit=limit
    )


@router.get("/export", response_model=ExportResponse)
async def export_decisions(db: AsyncSession = Depends(get_db)):
    decisions, total = await decision_service.list_decisions(db, limit=10_000)
    return ExportResponse(
        decisions=decisions,
        exported_at=datetime.now(timezone.utc),
        count=total,
    )


@router.post("/import", response_model=dict)
async def import_decisions(
    data: ImportRequest, db: AsyncSession = Depends(get_db)
):
    saved = []
    for d in data.decisions:
        created = await decision_service.create_decision(db, d, source="imported")
        saved.append(created)
    return {"imported": len(saved), "decisions": saved}


@router.get("/{decision_id}", response_model=DecisionResponse)
async def get_decision(decision_id: str, db: AsyncSession = Depends(get_db)):
    decision = await decision_service.get_decision(db, decision_id)
    if not decision:
        raise HTTPException(status_code=404, detail="Decision not found")
    return decision


@router.put("/{decision_id}", response_model=DecisionResponse)
async def update_decision(
    decision_id: str,
    data: DecisionUpdate,
    db: AsyncSession = Depends(get_db),
):
    decision = await decision_service.update_decision(db, decision_id, data)
    if not decision:
        raise HTTPException(status_code=404, detail="Decision not found")
    return decision


@router.delete("/{decision_id}", status_code=204)
async def delete_decision(
    decision_id: str, db: AsyncSession = Depends(get_db)
):
    deleted = await decision_service.delete_decision(db, decision_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Decision not found")
