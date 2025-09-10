# Setup script for AI Task Automation project

Write-Host "Setting up AI Task Automation project..." -ForegroundColor Green

# Create .env file for backend
Write-Host "Creating .env file for backend..." -ForegroundColor Yellow
if (-not (Test-Path "./backend/.env")) {
    Copy-Item "./backend/.env.example" "./backend/.env"
    Write-Host "Created .env file. Please update it with your API keys and configuration." -ForegroundColor Green
} else {
    Write-Host ".env file already exists." -ForegroundColor Yellow
}

# Setup backend
Write-Host "Setting up backend..." -ForegroundColor Yellow
Push-Location ./backend
try {
    # Create virtual environment if it doesn't exist
    if (-not (Test-Path "./venv")) {
        Write-Host "Creating virtual environment..." -ForegroundColor Yellow
        python -m venv venv
    }

    # Activate virtual environment
    Write-Host "Activating virtual environment..." -ForegroundColor Yellow
    & .\venv\Scripts\Activate.ps1

    # Install dependencies
    Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
    pip install -r requirements.txt

    Write-Host "Backend setup complete!" -ForegroundColor Green
} finally {
    Pop-Location
}

# Setup frontend
Write-Host "Setting up frontend..." -ForegroundColor Yellow
Push-Location ./frontend
try {
    # Install dependencies
    Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
    npm install

    Write-Host "Frontend setup complete!" -ForegroundColor Green
} finally {
    Pop-Location
}

Write-Host "Setup complete! You can now run the application using:" -ForegroundColor Green
Write-Host "  - Backend: cd backend && .\venv\Scripts\Activate.ps1 && uvicorn app.main:app --reload" -ForegroundColor Cyan
Write-Host "  - Frontend: cd frontend && npm start" -ForegroundColor Cyan
Write-Host "  - Or use Docker: docker-compose up" -ForegroundColor Cyan