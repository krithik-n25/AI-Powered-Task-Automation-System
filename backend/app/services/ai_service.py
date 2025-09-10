import openai
from pydantic import BaseModel
from typing import List, Optional
import os
from dotenv import load_dotenv
from app.schemas import AIResponse, AITask

# Load environment variables
load_dotenv()

# Set OpenAI API key
openai.api_key = os.getenv("OPENAI_API_KEY")

async def process_idea(idea: str) -> AIResponse:
    """
    Process a user's idea using OpenAI's GPT model and return structured tasks.
    """
    # System prompt to instruct the AI
    system_prompt = """
    You are an AI assistant that helps users automate tasks based on their ideas.
    For each idea, identify relevant tasks that can be performed via email, phone calls, or WhatsApp.
    
    For each task, provide:
    1. Type (email, call, or whatsapp)
    2. Priority (1-5, where 1 is highest)
    3. Recipient (email address or phone number format)
    4. Content (what should be communicated)
    5. Scheduled time (optional, ISO format)
    
    Format your response as JSON with a 'tasks' array and a 'reasoning' field.
    """
    
    try:
        response = await openai.ChatCompletion.acreate(
            model="gpt-4",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": idea}
            ],
            temperature=0.7,
            max_tokens=1500,
            response_format={"type": "json_object"}
        )
        
        # Parse the AI response
        content = response.choices[0].message.content
        
        # Convert to our schema
        import json
        parsed_json = json.loads(content)
        
        # Create AIResponse object
        ai_response = AIResponse(
            tasks=[AITask(**task) for task in parsed_json.get("tasks", [])],
            reasoning=parsed_json.get("reasoning", "No reasoning provided")
        )
        
        return ai_response
    except Exception as e:
        # Fallback error handling
        return AIResponse(
            tasks=[],
            reasoning=f"Error processing idea: {str(e)}"
        )

async def stream_processing(idea: str, websocket):
    """
    Stream the AI's thought process to the client via WebSocket.
    """
    try:
        # System prompt for streaming thoughts
        system_prompt = """
        You are an AI assistant that helps users automate tasks based on their ideas.
        Think step by step about what tasks would be appropriate for this idea.
        Your thoughts will be streamed to the user in real-time.
        """
        
        response = await openai.ChatCompletion.acreate(
            model="gpt-4",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": idea}
            ],
            temperature=0.7,
            max_tokens=1000,
            stream=True
        )
        
        collected_chunks = []
        collected_messages = ""
        
        # Stream the response
        async for chunk in response:
            chunk_message = chunk['choices'][0]['delta'].get('content', '')
            collected_chunks.append(chunk)
            collected_messages += chunk_message
            
            # Send the chunk to the WebSocket
            if chunk_message:
                await websocket.send_json({"type": "stream", "content": chunk_message})
        
        return collected_messages
    except Exception as e:
        await websocket.send_json({"type": "error", "content": str(e)})
        return None