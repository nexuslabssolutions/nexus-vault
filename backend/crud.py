from sqlalchemy.orm import Session
from typing import List
import models, schemas

# --- Tag CRUD Functions ---

def get_tag_by_name(db: Session, name: str) -> models.Tag | None:
    """
    Fetches a single tag by its unique name.

    Args:
        db: The database session.
        name: The name of the tag to fetch.

    Returns:
        The Tag object if found, otherwise None.
    """
    return db.query(models.Tag).filter(models.Tag.name == name).first()

def create_tag(db: Session, tag: schemas.TagCreate) -> models.Tag:
    """
    Creates a new tag in the database.

    Args:
        db: The database session.
        tag: The Pydantic schema containing the tag data (name).

    Returns:
        The newly created Tag database object.
    """
    db_tag = models.Tag(name=tag.name)
    db.add(db_tag)
    db.commit()
    db.refresh(db_tag)
    return db_tag

def get_or_create_tags(db: Session, tag_names: List[str]) -> List[models.Tag]:
    """
    Retrieves existing Tag objects or creates new ones based on a list of names.

    Args:
        db: The database session.
        tag_names: A list of tag names (strings).

    Returns:
        A list of Tag database objects corresponding to the names.
    """
    tags = []
    # Ensure tag names are unique, lowercase, and stripped of whitespace
    unique_names = set(name.strip().lower() for name in tag_names if name.strip())
    
    for name in unique_names:
        db_tag = get_tag_by_name(db, name=name)
        if db_tag is None:
            # Create tag if it doesn't exist
            db_tag = create_tag(db, schemas.TagCreate(name=name))
        tags.append(db_tag)
    return tags

# --- Prompt CRUD Functions ---

def get_prompts(db: Session, skip: int = 0, limit: int = 100) -> List[models.Prompt]:
    """
    Fetches a list of prompts, supporting pagination.

    Args:
        db: The database session.
        skip: Number of prompts to skip (for pagination).
        limit: Maximum number of prompts to return.

    Returns:
        A list of Prompt database objects.
    """
    return db.query(models.Prompt).offset(skip).limit(limit).all()

def create_prompt(db: Session, prompt: schemas.PromptCreate) -> models.Prompt:
    """
    Creates a new prompt template, handling tag association.

    Args:
        db: The database session.
        prompt: The Pydantic schema containing prompt data and tag names.

    Returns:
        The newly created Prompt database object.
    """
    # Resolve tag names to Tag objects, creating new tags if necessary
    tags_db = get_or_create_tags(db, prompt.tags)
    
    db_prompt = models.Prompt(
        title=prompt.title,
        description=prompt.description,
        content=prompt.content,
        tags=tags_db
    )
    db.add(db_prompt)
    db.commit()
    # Refresh to load relationships and defaults (like created_at)
    db.refresh(db_prompt) 
    return db_prompt

def update_prompt(db: Session, prompt_id: int, prompt_update: schemas.PromptCreate) -> models.Prompt | None:
    """
    Updates an existing prompt template, including its tags.

    Args:
        db: The database session.
        prompt_id: The ID of the prompt to update.
        prompt_update: Pydantic schema with the updated data and tag names.

    Returns:
        The updated Prompt database object, or None if not found.
    """
    db_prompt = db.query(models.Prompt).filter(models.Prompt.id == prompt_id).first()
    if db_prompt:
        # Update scalar fields
        db_prompt.title = prompt_update.title
        db_prompt.description = prompt_update.description
        db_prompt.content = prompt_update.content
        
        # Resolve and update tags
        new_tags = get_or_create_tags(db, prompt_update.tags)
        db_prompt.tags = new_tags
        
        db.commit()
        db.refresh(db_prompt)
    return db_prompt

def delete_prompt(db: Session, prompt_id: int) -> models.Prompt | None:
    """
    Deletes a prompt template by its ID.

    Args:
        db: The database session.
        prompt_id: The ID of the prompt to delete.

    Returns:
        The deleted Prompt object (before deletion), or None if not found.
    """
    db_prompt = db.query(models.Prompt).filter(models.Prompt.id == prompt_id).first()
    if db_prompt:
        db.delete(db_prompt)
        db.commit()
    # Note: Returning the object here might be useful for confirmation,
    # but it's detached from the session after commit.
    return db_prompt 

# --- Tag Read Function ---

def get_tags(db: Session, skip: int = 0, limit: int = 100) -> List[models.Tag]:
    """
    Fetches a list of all tags, supporting pagination.

    Args:
        db: The database session.
        skip: Number of tags to skip.
        limit: Maximum number of tags to return.

    Returns:
        A list of Tag database objects.
    """
    return db.query(models.Tag).offset(skip).limit(limit).all()