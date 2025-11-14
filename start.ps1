Write-Host "Elevate SaaS Revenue Planner - Starting..." -ForegroundColor Cyan
Write-Host ""

# Check if node_modules exists, if not, install dependencies
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
    Write-Host ""
}

Write-Host "Starting development server..." -ForegroundColor Green
Write-Host ""

npm run dev


