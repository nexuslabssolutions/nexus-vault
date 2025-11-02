import os
import json
from fastapi import FastAPI, HTTPException, Depends, UploadFile, File
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import google.generativeai as genai

# Local module imports
import crud, models, schemas
from database import SessionLocal, engine

# --- Database Initialization ---
# Create tables defined in models.py if they don't exist
models.Base.metadata.create_all(bind=engine)

# --- FastAPI App Initialization ---
app = FastAPI(title="Nexus Vault API", version="1.0.0") # Add title/version

# --- Middleware Configuration ---
origins = [
    # Allow local development origins
    "http://localhost",
    "http://localhost:8080", # Common dev port
    "http://localhost:5173", # Default Vite dev port
    # Add your actual frontend URL if deployed
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"], # Allow all methods (GET, POST, PUT, DELETE, etc.)
    allow_headers=["*"], # Allow all headers
)

# --- External API Configuration ---
# Configure Gemini API Key from environment variable
api_key = os.getenv("API_KEY")
if not api_key:
    raise ValueError("API_KEY environment variable not set!")
genai.configure(api_key=api_key)

# --- Database Dependency ---
def get_db():
    """FastAPI dependency to create and manage database sessions per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close() # Ensure session is closed even if errors occur

# --- API Endpoints ---

# --- Generation Endpoint ---
@app.post("/api/generate", tags=["Generation"])
async def generate_content(request: schemas.GenerateRequest):
    """
    Generates content using the configured Google Gemini model.
    Conditionally applies a system prompt based on `is_playground_mode`.
    """
    try:
        model = genai.GenerativeModel(request.model)
        
        # --- Playground Mode ---
        if request.is_playground_mode:
            final_request = request.prompt
            response = model.generate_content(final_request)
            return {"text": response.text}

        # --- Clean Prompt Mode (VS Logic) ---
        else:
            # VS meta-prompt.
            system_instruction = (
                "You are an expert prompt-generating AI. Your task is to generate a diverse set of 3 high-quality prompt templates based on the user's request. "
                "You must use the Verbalized Sampling technique. "
                "You must return ONLY a raw JSON object (as a string) with a single key 'responses'. "
                "The 'responses' key must contain a list of 3 prompt objects. Each object must have a 'text' key (the prompt) and a 'probability' key (a number from 0.0 to 1.0). "
                "Example Format: {\"responses\": [{\"text\": \"A prompt about {{topic}}...\", \"probability\": 0.6}, ...]} "
                "CRITICAL: All placeholders in the 'text' of the generated prompts MUST use the double curly brace {{placeholder}} format."
            )
            final_request = f"{system_instruction}\n\nUSER REQUEST:\n{request.prompt}"
            
            # 5. Force the model to output JSON
            generation_config = genai.types.GenerationConfig(
                response_mime_type="application/json"
            )
            
            response = model.generate_content(final_request, generation_config=generation_config)
            
            # 6. Parse the AI's JSON string and transform it for our frontend
            try:
                # The AI gives us a JSON string
                ai_json_string = response.text
                ai_data = json.loads(ai_json_string)
                
                # The AI returns {"responses": [...]}, but our frontend wants {"prompts": [...]}
                # We do the mapping here in the backend.
                generated_prompts = ai_data.get("responses", [])
                
                # 7. Return the new JSON shape
                return {"prompts": generated_prompts}
                
            except (json.JSONDecodeError, AttributeError) as e:
                print(f"Error parsing AI's JSON response: {e}")
                print(f"Raw AI response: {response.text}")
                raise HTTPException(status_code=500, detail="The AI returned an invalid format. Please try again.")

    except Exception as e:
        print(f"Error generating content: {e}") # Log error for debugging
        # Provide a generic error to the client for security
        raise HTTPException(status_code=500, detail="Error generating content from AI model.")

# --- Prompt Template CRUD API Endpoints ---
@app.post("/api/prompts", response_model=schemas.Prompt, status_code=201, tags=["Prompts"])
def create_prompt_endpoint(prompt: schemas.PromptCreate, db: Session = Depends(get_db)):
    """Creates a new prompt template."""
    try:
        return crud.create_prompt(db=db, prompt=prompt)
    except Exception as e:
         print(f"Error creating prompt: {e}")
         raise HTTPException(status_code=400, detail=f"Error creating prompt: {e}")

@app.get("/api/prompts", response_model=List[schemas.Prompt], tags=["Prompts"])
def read_prompts_endpoint(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Retrieves a list of prompt templates with optional pagination."""
    prompts = crud.get_prompts(db, skip=skip, limit=limit)
    return prompts

@app.put("/api/prompts/{prompt_id}", response_model=schemas.Prompt, tags=["Prompts"])
def update_prompt_endpoint(prompt_id: int, prompt: schemas.PromptCreate, db: Session = Depends(get_db)):
    """Updates an existing prompt template by ID."""
    db_prompt = crud.update_prompt(db, prompt_id=prompt_id, prompt_update=prompt)
    if db_prompt is None:
        raise HTTPException(status_code=404, detail="Prompt not found")
    return db_prompt

@app.delete("/api/prompts/{prompt_id}", status_code=204, tags=["Prompts"]) # Use 204 No Content for successful DELETE
def delete_prompt_endpoint(prompt_id: int, db: Session = Depends(get_db)):
    """Deletes a prompt template by ID."""
    db_prompt = crud.delete_prompt(db, prompt_id=prompt_id)
    if db_prompt is None:
        raise HTTPException(status_code=404, detail="Prompt not found")
    # Return nothing on successful delete (204 No Content)
    return Response(status_code=204)


# --- Tag Endpoints ---
@app.get("/api/tags", response_model=List[schemas.Tag], tags=["Tags"])
def read_tags_endpoint(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Retrieves a list of all tags with optional pagination."""
    tags = crud.get_tags(db, skip=skip, limit=limit)
    return tags

# --- Import / Export Endpoints ---
@app.get("/api/export", tags=["Import/Export"])
async def export_prompts_endpoint(db: Session = Depends(get_db)):
    """Exports all prompts in a format suitable for re-importing."""
    try:
        prompts_db = crud.get_prompts(db, limit=1000)
        prompts_export_data = []
        for p in prompts_db:
            prompts_export_data.append({
                "title": p.title,
                "description": p.description,
                "content": p.content,
                "tags": [tag.name for tag in p.tags]
            })
        json_content = json.dumps(prompts_export_data, indent=2).encode('utf-8')
        return Response(
            content=json_content,
            media_type="application/json",
            headers={
                "Content-Disposition": "attachment; filename=nexus_vault_export.json"
            }
        )
    except Exception as e:
        print(f"Error exporting prompts: {e}")
        raise HTTPException(status_code=500, detail="Failed to export prompts.")


@app.post("/api/import", tags=["Import/Export"])
async def import_prompts_endpoint(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Imports prompts from an uploaded JSON file."""
    if file.content_type != "application/json":
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload a JSON file.")
    try:
        content = await file.read()
        prompts_data = json.loads(content)
        if not isinstance(prompts_data, list):
            raise HTTPException(status_code=400, detail="Invalid JSON format. Expected a list of prompts.")

        imported_count = 0
        skipped_count = 0
        errors = []
        for index, item in enumerate(prompts_data):
            try:
                prompt_to_create = schemas.PromptCreate(**item)
                crud.create_prompt(db=db, prompt=prompt_to_create)
                imported_count += 1
            except Exception as item_error:
                skipped_count += 1
                errors.append(f"Item {index + 1}: {str(item_error)}")
                print(f"Error importing item {index + 1}: {item_error}")

        print(f"Import finished. Imported: {imported_count}, Skipped: {skipped_count}.")
        if errors: print("Import errors:", errors)
        return {
            "message": f"Import finished. Successfully imported {imported_count} prompts.",
            "skipped": skipped_count, "errors": errors[:10]
        }
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON file. Could not decode content.")
    except Exception as e:
        print(f"Error importing prompts: {e}")
        raise HTTPException(status_code=500, detail=f"An unexpected error occurred during import: {e}")

# --- Frontend Serving ---
# Mount the static directory built by the frontend process
app.mount("/", StaticFiles(directory="static", html=True), name="static")