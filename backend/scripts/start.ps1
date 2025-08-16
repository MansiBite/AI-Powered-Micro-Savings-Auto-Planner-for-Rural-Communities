# PowerShell script to start the FinTech AI Advisor Backend

Write-Host "🚀 Starting FinTech AI Advisor Backend..." -ForegroundColor Green

# Check if virtual environment exists
if (-not (Test-Path "venv")) {
    Write-Host "📦 Creating virtual environment..." -ForegroundColor Yellow
    python -m venv venv
}

# Activate virtual environment
Write-Host "🔧 Activating virtual environment..." -ForegroundColor Yellow
& "venv\Scripts\Activate.ps1"

# Install dependencies
Write-Host "📥 Installing dependencies..." -ForegroundColor Yellow
pip install -r requirements.txt

# Initialize database
Write-Host "🗄️ Initializing database..." -ForegroundColor Yellow
python scripts\init_db.py

# Start the server
Write-Host "🌐 Starting FastAPI server..." -ForegroundColor Green
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
