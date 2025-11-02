from sqlalchemy import Column, Integer, String, Text, DateTime, Table, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

# --- Association Table ---

# Defines the many-to-many relationship between Prompts and Tags.
prompt_tags = Table(
    "prompt_tags",
    Base.metadata,
    Column("prompt_id", Integer, ForeignKey("prompts.id"), primary_key=True),
    Column("tag_id", Integer, ForeignKey("tags.id"), primary_key=True),
)

# --- Database Models ---

class Tag(Base):
    """SQLAlchemy model representing a Tag."""
    __tablename__ = "tags"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    
    # Relationship back to Prompt (many-to-many)
    prompts = relationship(
        "Prompt", secondary=prompt_tags, back_populates="tags"
    )

class Prompt(Base):
    """SQLAlchemy model representing a Prompt Template."""
    __tablename__ = "prompts"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    content = Column(Text, nullable=False)
    # Use Python-side default for better compatibility and control
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False) 
    
    # Relationship to Tag (many-to-many)
    tags = relationship(
        "Tag", secondary=prompt_tags, back_populates="prompts"
    )