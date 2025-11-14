@echo off
echo Elevate SaaS Revenue Planner - Starting...
echo.

REM Check if node_modules exists, if not, install dependencies
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    echo.
)

echo Starting development server...
echo.
call npm run dev

pause


