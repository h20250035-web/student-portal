@echo off
REM Start Transportation Management System
REM This script starts MongoDB, Backend, and Frontend

echo.
echo ======================================
echo Transportation Management System
echo ======================================
echo.

REM Check and start MongoDB
echo Checking MongoDB...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0check-mongodb.ps1"

if %errorlevel% neq 0 (
    echo.
    echo MongoDB startup failed or is not installed.
    echo Please install and start MongoDB before running this script.
    echo.
    pause
    exit /b 1
)

echo.
echo ======================================
echo Starting Application Services
echo ======================================
echo.

REM Start Backend
echo Starting Backend on port 5000...
cd /d "%~dp0Backend"
start "Backend - Node.js" cmd /k npm run dev

timeout /t 3 /nobreak

REM Start Frontend
echo Starting Frontend on port 3000...
cd /d "%~dp0Frontend"
start "Frontend - Next.js" cmd /k npm run dev

echo.
echo ======================================
echo System started successfully!
echo ======================================
echo.
echo MongoDB:  localhost:27017
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Opening Frontend in browser...
timeout /t 2 /nobreak

start http://localhost:3000

echo.
echo Services are starting. Check the terminal windows for logs.
echo If the browser doesn't open, navigate to: http://localhost:3000
echo.
pause
