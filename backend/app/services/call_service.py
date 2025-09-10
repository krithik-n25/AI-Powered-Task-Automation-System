from twilio.rest import Client
import os
from dotenv import load_dotenv
from typing import Dict, Any

# Load environment variables
load_dotenv()

# Get Twilio credentials from environment variables
TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER")

async def make_phone_call(to_number: str, message: str) -> Dict[str, Any]:
    """
    Make a phone call using Twilio API.
    
    Args:
        to_number: The phone number to call
        message: The message to be spoken during the call
        
    Returns:
        A dictionary with the result of the operation
    """
    # Check if Twilio credentials are set
    if not all([TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER]):
        return {
            "success": False,
            "message": "Twilio credentials not configured"
        }
    
    try:
        # Initialize Twilio client
        client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
        
        # Create TwiML to speak the message
        twiml = f'<Response><Say>{message}</Say></Response>'
        
        # Make the call
        call = client.calls.create(
            twiml=twiml,
            to=to_number,
            from_=TWILIO_PHONE_NUMBER
        )
        
        return {
            "success": True,
            "call_sid": call.sid,
            "status": call.status,
            "message": f"Call initiated with SID: {call.sid}"
        }
    except Exception as e:
        return {
            "success": False,
            "message": str(e),
            "error_type": type(e).__name__
        }