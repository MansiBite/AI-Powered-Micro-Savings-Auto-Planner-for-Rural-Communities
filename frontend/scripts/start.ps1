# PowerShell script to start the FinTech AI Advisor Frontend

Write-Host "🚀 Starting FinTech AI Advisor Frontend..." -ForegroundColor Green

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
}

# Start the development server
Write-Host "🌐 Starting Vite development server..." -ForegroundColor Green
npm run dev
