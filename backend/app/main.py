from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db, engine
from app.models import Base, User, Idea, Task
from app.schemas import IdeaCreate, TaskCreate, TaskResponse
from app.services import ai_service, email_service, call_service, whatsapp_service
from app.auth import get_current_user

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Task Automation API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def send_message(self, message: str, websocket: WebSocket):
        await websocket.send_json({"type": "stream", "content": message})

manager = ConnectionManager()

# WebSocket endpoint for streaming AI responses
@app.websocket("/ws/stream")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()  # Keep connection alive
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# Process idea endpoint
@app.post("/api/ideas", response_model=List[TaskResponse])
async def process_idea(
    idea_data: IdeaCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Store the idea in the database
    new_idea = Idea(
        content=idea_data.content,
        user_id=current_user.id
    )
    db.add(new_idea)
    db.commit()
    db.refresh(new_idea)
    
    # Process the idea with AI
    ai_response = await ai_service.process_idea(idea_data.content)
    
    # Store and return tasks
    tasks = []
    for task_data in ai_response.tasks:
        new_task = Task(
            idea_id=new_idea.id,
            type=task_data.type,
            priority=task_data.priority,
            recipient=task_data.recipient,
            content=task_data.content,
            scheduled_time=task_data.scheduled_time,
            status="pending"
        )
        db.add(new_task)
        tasks.append(new_task)
    
    db.commit()
    for task in tasks:
        db.refresh(task)
    
    return tasks

# Execute task endpoint
@app.post("/api/tasks/{task_id}/execute", response_model=TaskResponse)
async def execute_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Get the task from the database
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Check if the user owns the task
    idea = db.query(Idea).filter(Idea.id == task.idea_id).first()
    if idea.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to execute this task")
    
    # Execute the task based on its type
    result = {"success": False, "message": "Unknown task type"}
    
    if task.type == "email":
        result = await email_service.send_email(
            recipient_email=task.recipient,
            subject=f"Task from your idea: {idea.content[:50]}...",
            content=task.content
        )
    elif task.type == "call":
        result = await call_service.make_phone_call(
            to_number=task.recipient,
            message=task.content
        )
    elif task.type == "whatsapp":
        result = await whatsapp_service.send_whatsapp_message(
            to_number=task.recipient,
            message=task.content
        )
    
    # Update task status in the database
    task.status = "completed" if result.get("success") else "failed"
    task.result = result
    db.commit()
    db.refresh(task)
    
    return task

# Execute all tasks endpoint
@app.post("/api/ideas/{idea_id}/execute-all", response_model=List[TaskResponse])
async def execute_all_tasks(
    idea_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Get the idea from the database
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    if not idea:
        raise HTTPException(status_code=404, detail="Idea not found")
    
    # Check if the user owns the idea
    if idea.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to execute these tasks")
    
    # Get all tasks for the idea
    tasks = db.query(Task).filter(Task.idea_id == idea_id).all()
    
    # Execute each task
    for task in tasks:
        await execute_task(task.id, db, current_user)
    
    return tasks