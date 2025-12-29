import asyncio
import time
from fastapi import FastAPI, Depends, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

from . import models, schemas, database, metrics_service, llm_service
from .database import engine, get_db

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Agent Management Platform")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    # Start the metrics broadcaster in the background
    asyncio.create_task(metrics_service.metrics_broadcaster())

# --- Agent Endpoints ---

@app.post("/agents/", response_model=schemas.Agent)
def create_agent(agent: schemas.AgentCreate, db: Session = Depends(get_db)):
    db_agent = models.Agent(**agent.dict())
    db.add(db_agent)
    db.commit()
    db.refresh(db_agent)
    return db_agent

@app.get("/agents/", response_model=List[schemas.Agent])
def read_agents(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    agents = db.query(models.Agent).offset(skip).limit(limit).all()
    return agents

@app.get("/agents/{agent_id}", response_model=schemas.Agent)
def read_agent(agent_id: int, db: Session = Depends(get_db)):
    db_agent = db.query(models.Agent).filter(models.Agent.id == agent_id).first()
    if db_agent is None:
        raise HTTPException(status_code=404, detail="Agent not found")
    return db_agent

@app.put("/agents/{agent_id}", response_model=schemas.Agent)
def update_agent(agent_id: int, agent_update: schemas.AgentUpdate, db: Session = Depends(get_db)):
    db_agent = db.query(models.Agent).filter(models.Agent.id == agent_id).first()
    if db_agent is None:
        raise HTTPException(status_code=404, detail="Agent not found")
    
    update_data = agent_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_agent, key, value)
    
    db.commit()
    db.refresh(db_agent)
    return db_agent

@app.delete("/agents/{agent_id}")
def delete_agent(agent_id: int, db: Session = Depends(get_db)):
    db_agent = db.query(models.Agent).filter(models.Agent.id == agent_id).first()
    if db_agent is None:
        raise HTTPException(status_code=404, detail="Agent not found")
    
    db.delete(db_agent)
    db.commit()
    return {"detail": "Agent deleted"}

# --- Chat Endpoints ---

@app.get("/agents/{agent_id}/history", response_model=List[schemas.Conversation])
def get_chat_history(agent_id: int, db: Session = Depends(get_db)):
    return db.query(models.Conversation).filter(models.Conversation.agent_id == agent_id).all()

@app.post("/agents/{agent_id}/chat", response_model=schemas.Conversation)
async def chat_with_agent(agent_id: int, request: schemas.ChatRequest, db: Session = Depends(get_db)):
    db_agent = db.query(models.Agent).filter(models.Agent.id == agent_id).first()
    if not db_agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    # Save user message
    user_msg = models.Conversation(agent_id=agent_id, role="user", content=request.message)
    db.add(user_msg)
    db.commit()

    # Get history for context
    history = db.query(models.Conversation).filter(models.Conversation.agent_id == agent_id).all()

    # Generate AI response
    ai_service = llm_service.LLMService(model_name=db_agent.model_selection)
    try:
        start_time = time.time()
        response_text, usage_metadata = await ai_service.generate_response(db_agent.system_prompt, history[:-1], request.message)
        end_time = time.time()
        
        # Calculate latency in ms
        latency_ms = int((end_time - start_time) * 1000)
        
        # Update real-time metrics
        metrics_service.update_metrics(
            tokens=usage_metadata.get("total_tokens", 0),
            latency_ms=latency_ms
        )
        
    except Exception as e:
        print(f"LLM Error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

    # Save AI message
    ai_msg = models.Conversation(agent_id=agent_id, role="assistant", content=response_text)
    db.add(ai_msg)
    db.commit()
    db.refresh(ai_msg)

    return ai_msg

# --- WebSocket Metrics ---

@app.websocket("/ws/metrics")
async def websocket_endpoint(websocket: WebSocket):
    await metrics_service.manager.connect(websocket)
    try:
        while True:
            # Keep the connection open
            await websocket.receive_text()
    except WebSocketDisconnect:
        metrics_service.manager.disconnect(websocket)
