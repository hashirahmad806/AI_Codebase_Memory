"""
Pydantic v2 schemas for request / response validation.

Design notes:
- DecisionResponse is the canonical read shape returned to the frontend.
- DecisionCreate / DecisionUpdate follow the same field set minus server-set fields.
- All datetime fields use ISO-8601 strings in responses for easy JSON serialisation.
"""
from __future__ import annotations
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, field_validator


# ── Decision CRUD ─────────────────────────────────────────────────────────────

VALID_CATEGORIES = [
    "Database", "Authentication", "Architecture", "Frontend",
    "Backend", "DevOps", "Security", "Performance", "API",
    "Testing", "Deployment", "Infrastructure", "Other",
]


class DecisionCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=500)
    category: str = Field(..., min_length=1)
    decision: str = Field(..., min_length=1)
    reason: Optional[str] = None
    alternatives: Optional[str] = None
    tags: list[str] = Field(default_factory=list)
    author: Optional[str] = None

    @field_validator("tags", mode="before")
    @classmethod
    def normalise_tags(cls, v):
        if isinstance(v, str):
            return [t.strip() for t in v.split(",") if t.strip()]
        return [str(t).strip().lower() for t in (v or [])]


class DecisionUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=500)
    category: Optional[str] = None
    decision: Optional[str] = Field(None, min_length=1)
    reason: Optional[str] = None
    alternatives: Optional[str] = None
    tags: Optional[list[str]] = None
    author: Optional[str] = None

    @field_validator("tags", mode="before")
    @classmethod
    def normalise_tags(cls, v):
        if v is None:
            return v
        if isinstance(v, str):
            return [t.strip() for t in v.split(",") if t.strip()]
        return [str(t).strip().lower() for t in v]


class DecisionResponse(BaseModel):
    id: str
    title: str
    category: str
    decision: str
    reason: Optional[str] = None
    alternatives: Optional[str] = None
    tags: list[str] = []
    author: Optional[str] = None
    source: str = "manual"
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ── Paginated list ────────────────────────────────────────────────────────────

class DecisionListResponse(BaseModel):
    decisions: list[DecisionResponse]
    total: int
    skip: int
    limit: int


# ── Search ────────────────────────────────────────────────────────────────────

class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1)
    top_k: int = Field(5, ge=1, le=20)
    category: Optional[str] = None


class SearchResult(BaseModel):
    decision: DecisionResponse
    score: float
    relevance: str  # "high" | "medium" | "low"


class SearchResponse(BaseModel):
    query: str
    results: list[SearchResult]
    total: int


# ── Chat ──────────────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str  # "user" | "assistant"
    content: str


class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1)
    history: list[ChatMessage] = Field(default_factory=list)


class ChatResponse(BaseModel):
    answer: str
    sources: list[DecisionResponse] = []
    model: str


# ── Memory Extraction ─────────────────────────────────────────────────────────

class ExtractRequest(BaseModel):
    text: str = Field(..., min_length=10)
    author: Optional[str] = None


class ExtractResponse(BaseModel):
    extracted: list[dict]
    saved: list[DecisionResponse]
    count: int


# ── Dashboard ─────────────────────────────────────────────────────────────────

class CategoryCount(BaseModel):
    category: str
    count: int


class TagCount(BaseModel):
    tag: str
    count: int


class DashboardResponse(BaseModel):
    total_decisions: int
    categories: list[CategoryCount]
    recent_decisions: list[DecisionResponse]
    top_tags: list[TagCount]
    decisions_this_week: int
    decisions_this_month: int


# ── Timeline ──────────────────────────────────────────────────────────────────

class TimelineItem(BaseModel):
    date: str  # "YYYY-MM-DD"
    decisions: list[DecisionResponse]


class TimelineResponse(BaseModel):
    items: list[TimelineItem]
    total: int


# ── Import / Export ───────────────────────────────────────────────────────────

class ExportResponse(BaseModel):
    decisions: list[DecisionResponse]
    exported_at: datetime
    count: int


class ImportRequest(BaseModel):
    decisions: list[DecisionCreate]
