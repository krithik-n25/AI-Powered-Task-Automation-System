#!/bin/bash

echo "Setting up AI Task Automation project..."

# Create .env file for backend
echo "Creating .env file for backend..."
if [ ! -f "./backend/.env" ]; then
    cp ./backend/.env.example ./backend/.env
    echo "Created .env file. Please update it with your API keys and configuration."
else
    echo ".env file already exists."
fi

# Setup backend
echo "Setting up backend..."
cd ./backend || exit

# Create virtual environment if it doesn't exist
if [ ! -d "./venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "Activating virtual environment..."
source ./venv/bin/activate

# Install dependencies
echo "Installing backend dependencies..."
pip install -r requirements.txt

echo "Backend setup complete!"
deactivate
cd ..

# Setup frontend
echo "Setting up frontend..."
cd ./frontend || exit

# Install dependencies
echo "Installing frontend dependencies..."
npm install

echo "Frontend setup complete!"
cd ..

echo "Setup complete! You can now run the application using:"
echo "  - Backend: cd backend && source venv/bin/activate && uvicorn app.main:app --reload"
echo "  - Frontend: cd frontend && npm start"
echo "  - Or use Docker: docker-compose up"