from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Dict, Any, Union
from datetime import datetime

# User schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime

    class Config:
        orm_mode = True

# Idea schemas
class IdeaBase(BaseModel):
    content: str

class IdeaCreate(IdeaBase):
    pass

class IdeaResponse(IdeaBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        orm_mode = True

# Task schemas
class TaskBase(BaseModel):
    type: str
    priority: int = Field(..., ge=1, le=5)
    recipient: str
    content: str
    scheduled_time: Optional[datetime] = None

class TaskCreate(TaskBase):
    pass

class TaskResponse(TaskBase):
    id: int
    idea_id: int
    status: str
    result: Optional[Dict[str, Any]] = None
    created_at: datetime
    executed_at: Optional[datetime] = None

    class Config:
        orm_mode = True

# Authentication schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# AI response schema
class AITask(BaseModel):
    type: str
    priority: int
    recipient: str
    content: str
    scheduled_time: Optional[str] = None

class AIResponse(BaseModel):
    tasks: List[AITask]
    reasoning: str