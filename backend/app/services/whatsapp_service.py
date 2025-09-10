import requests
import os
from dotenv import load_dotenv
from typing import Dict, Any

# Load environment variables
load_dotenv()

# Get WhatsApp API credentials from environment variables
WHATSAPP_API_TOKEN = os.getenv("WHATSAPP_API_TOKEN")
WHATSAPP_PHONE_NUMBER_ID = os.getenv("WHATSAPP_PHONE_NUMBER_ID")

async def send_whatsapp_message(to_number: str, message: str) -> Dict[str, Any]:
    """
    Send a WhatsApp message using Meta WhatsApp Business API.
    
    Args:
        to_number: The phone number to send the message to (with country code)
        message: The message content
        
    Returns:
        A dictionary with the result of the operation
    """
    # Check if WhatsApp API credentials are set
    if not all([WHATSAPP_API_TOKEN, WHATSAPP_PHONE_NUMBER_ID]):
        return {
            "success": False,
            "message": "WhatsApp API credentials not configured"
        }
    
    # Prepare headers and data for the API request
    headers = {
        'Authorization': f'Bearer {WHATSAPP_API_TOKEN}',
        'Content-Type': 'application/json'
    }
    
    data = {
        "messaging_product": "whatsapp",
        "recipient_type": "individual",
        "to": to_number,
        "type": "text",
        "text": {"body": message}
    }
    
    try:
        # Make the API request
        response = requests.post(
            f'https://graph.facebook.com/v17.0/{WHATSAPP_PHONE_NUMBER_ID}/messages',
            headers=headers,
            json=data
        )
        
        # Parse the response
        response_data = response.json()
        
        if response.status_code == 200:
            return {
                "success": True,
                "message_id": response_data.get("messages", [{}])[0].get("id"),
                "status": "sent",
                "message": "WhatsApp message sent successfully"
            }
        else:
            return {
                "success": False,
                "status": "failed",
                "error_code": response.status_code,
                "message": response_data.get("error", {}).get("message", "Unknown error")
            }
    except Exception as e:
        return {
            "success": False,
            "message": str(e),
            "error_type": type(e).__name__
        }