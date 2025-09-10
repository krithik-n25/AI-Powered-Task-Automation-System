from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
import os
from dotenv import load_dotenv
from typing import Dict, Any

# Load environment variables
load_dotenv()

# Get SendGrid API key from environment variables
SENDGRID_API_KEY = os.getenv("SENDGRID_API_KEY")
FROM_EMAIL = os.getenv("FROM_EMAIL", "noreply@taskautomation.com")

async def send_email(recipient_email: str, subject: str, content: str) -> Dict[str, Any]:
    """
    Send an email using SendGrid API.
    
    Args:
        recipient_email: The email address of the recipient
        subject: The subject of the email
        content: The HTML content of the email
        
    Returns:
        A dictionary with the result of the operation
    """
    message = Mail(
        from_email=FROM_EMAIL,
        to_emails=recipient_email,
        subject=subject,
        html_content=content)
    
    try:
        sg = SendGridAPIClient(api_key=SENDGRID_API_KEY)
        response = sg.send(message)
        return {
            "status_code": response.status_code,
            "success": True if response.status_code == 202 else False,
            "message": "Email sent successfully" if response.status_code == 202 else "Failed to send email"
        }
    except Exception as e:
        return {
            "success": False, 
            "message": str(e),
            "error_type": type(e).__name__
        }