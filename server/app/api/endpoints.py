from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from app.services import github_service, rag_service
from typing import List, Optional
from app.routers.auth import get_current_user
from app.models.user import UserInDB
from app.auth.security import decrypt_token

router = APIRouter()

class IngestRequest(BaseModel):
    repo_url: str
    github_token: Optional[str] = None

class ChatRequest(BaseModel):
    query: str
    history: Optional[List[dict]] = []

class ReadmeRequest(BaseModel):
    repo_url: str

import traceback

from fastapi import BackgroundTasks
import uuid

# Simple in-memory status store
ingestion_status = {}

class IngestResponse(BaseModel):
    task_id: str
    message: str

@router.post("/ingest", response_model=IngestResponse)
async def ingest_repo(
    request: IngestRequest, 
    background_tasks: BackgroundTasks,
    current_user: UserInDB = Depends(get_current_user)
):
    token_to_use = request.github_token
    
    if not token_to_use and current_user.github_token_encrypted:
        token_to_use = decrypt_token(current_user.github_token_encrypted)
        
    if not token_to_use:
        raise HTTPException(status_code=400, detail="GitHub token is required. Please provide it or save it in your profile.")
    
    task_id = str(uuid.uuid4())
    ingestion_status[task_id] = {"status": "processing", "message": "Ingestion started"}
    
    background_tasks.add_task(process_ingestion, task_id, request.repo_url, token_to_use)
    
    return {"task_id": task_id, "message": "Ingestion started in background"}

def process_ingestion(task_id: str, repo_url: str, token: str):
    try:
        files = github_service.fetch_repo_content(repo_url, token)
        rag_service.ingest_documents(files)
        ingestion_status[task_id] = {"status": "completed", "message": "Ingestion successful", "file_count": len(files)}
    except Exception as e:
        traceback.print_exc()
        ingestion_status[task_id] = {"status": "failed", "message": str(e)}

@router.get("/ingest/status/{task_id}")
async def get_ingest_status(task_id: str):
    status = ingestion_status.get(task_id)
    if not status:
        raise HTTPException(status_code=404, detail="Task not found")
    return status

@router.post("/chat")
async def chat(request: ChatRequest):
    try:
        result = rag_service.chat_with_repo(request.query, request.history)
        return {"response": result["answer"], "sources": result["sources"]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate-readme")
async def generate_readme(request: ReadmeRequest):
    try:
        result = rag_service.generate_readme(request.repo_url)
        # generate_readme calls chat_with_repo, so it returns the dict now
        return {"readme": result["answer"]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
