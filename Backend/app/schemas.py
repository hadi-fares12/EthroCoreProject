from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional

class ConversationBase(BaseModel):
    role: str
    content: str

class ConversationCreate(ConversationBase):
    agent_id: int

class Conversation(ConversationBase):
    id: int
    agent_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class AgentBase(BaseModel):
    name: str
    system_prompt: str
    model_selection: str = "gemini-2.0-flash"

class AgentCreate(AgentBase):
    pass

class AgentUpdate(BaseModel):
    name: Optional[str] = None
    system_prompt: Optional[str] = None
    model_selection: Optional[str] = None

class Agent(AgentBase):
    id: int
    created_at: datetime
    conversations: List[Conversation] = []

    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    message: str

class Metrics(BaseModel):
    tokens_processed: int
    latency_ms: int
    message_count: int
    timestamp: datetime
