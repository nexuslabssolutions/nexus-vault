from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional

# --- Tag Schemas ---

class TagBase(BaseModel):
    """Base schema for Tag, used for creation."""
    name: str

class TagCreate(TagBase):
    """Schema for creating a new Tag (identical to base)."""
    pass

class Tag(TagBase):
    """Schema for reading a Tag, includes the ID."""
    id: int

    class Config:
        from_attributes = True


# --- Prompt Schemas ---

class PromptBase(BaseModel):
    """Base schema for Prompt with common attributes."""
    title: str = Field(..., min_length=1, max_length=255) # Add validation
    description: Optional[str] = None # Use Optional explicitly
    content: str = Field(..., min_length=1) # Add validation

# Schema used for creating/updating a Prompt (accepts tag names)
class PromptCreate(PromptBase):
    """Schema for creating or updating a Prompt."""
    tags: List[str] = []

# Schema used for reading a Prompt from the API (returns Tag objects)
class Prompt(PromptBase):
    """Schema for reading a Prompt, includes ID, creation date, and Tag objects."""
    id: int
    created_at: datetime
    tags: List[Tag] = []

    class Config:
        from_attributes = True


# --- Generation Schemas ---
        
class GenerateRequest(BaseModel):
    """Schema for the request to the /generate endpoint."""
    prompt: str
    model: str
    is_playground_mode: bool = False # <-- ADD THIS LINE

class GenerateResponse(BaseModel):
    """Schema for the response from the /generate endpoint."""
    text: str