# AI-Powered Task Automation System

This project is a web application that allows users to enter an idea, and the system uses AI to analyze the idea and automatically perform related tasks like sending emails, making phone calls, and initiating WhatsApp chats. The system provides real-time feedback on the AI's thinking process through WebSocket streaming.

## Project Structure

```
├── backend/               # FastAPI backend
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py       # FastAPI application
│   │   ├── models.py     # Database models
│   │   ├── schemas.py    # Pydantic schemas
│   │   ├── database.py   # Database connection
│   │   ├── auth.py       # Authentication
│   │   └── services/     # Service modules
│   │       ├── __init__.py
│   │       ├── ai_service.py
│   │       ├── email_service.py
│   │       ├── call_service.py
│   │       └── whatsapp_service.py
│   ├── requirements.txt  # Python dependencies
│   └── .env.example      # Environment variables example
├── frontend/             # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── redux/        # Redux state management
│   │   ├── types/        # TypeScript types
│   │   ├── App.tsx       # Main application
│   │   └── index.tsx     # Entry point
│   ├── package.json      # Node.js dependencies
│   └── tsconfig.json     # TypeScript configuration
└── docker-compose.yml    # Docker configuration
```

## Tech Stack

- **Frontend**: React, TypeScript, Redux Toolkit, Tailwind CSS
- **Backend**: FastAPI, SQLAlchemy, Pydantic
- **Database**: PostgreSQL
- **AI**: OpenAI API (GPT-4)
- **Communication**: SendGrid (Email), Twilio (Phone Calls), WhatsApp Business API
- **Infrastructure**: Docker, Nginx

## Getting Started

1. Clone the repository
2. Set up environment variables (copy `.env.example` to `.env` and fill in values)
3. Run `docker-compose up` to start the application
4. Access the frontend at http://localhost:3000

## Features

- User authentication and authorization
- Idea submission and processing with AI
- Task generation and preview
- Email, phone call, and WhatsApp message execution
- Task history and management

## Development Roadmap

See the [MVP Roadmap](docs/mvp-roadmap.md) for the development plan.