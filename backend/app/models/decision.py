from sqlalchemy import Column, String, Text, DateTime, JSON
from sqlalchemy.sql import func
import uuid
from app.db.database import Base


class Decision(Base):
    __tablename__ = "decisions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String(500), nullable=False, index=True)
    category = Column(String(100), nullable=False, index=True)
    decision = Column(Text, nullable=False)
    reason = Column(Text, nullable=True)
    alternatives = Column(Text, nullable=True)
    tags = Column(JSON, default=list)           # stored as JSON array
    author = Column(String(200), nullable=True)
    source = Column(String(100), default="manual")  # "manual" | "extracted" | "imported"
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )
