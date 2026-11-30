@echo off
title MSGI Connect - Local App
color 0A

echo.
echo  ==========================================
echo   MSGI Connect - Starting Local App...
echo  ==========================================
echo.

cd /d "C:\antigravity\MSGI-FAMILY\msec-erp\backend"

echo  [1/3] Starting Backend (FastAPI)...
set DISABLE_SQLALCHEMY_CEXT=1
start "MSGI Backend" cmd /k ".venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000"

timeout /t 3 /nobreak >nul

echo  [2/3] Starting Frontend (Vite)...
cd /d "C:\antigravity\MSGI-FAMILY\msec-erp\frontend"
start "MSGI Frontend" cmd /k "npm run dev"

timeout /t 5 /nobreak >nul

echo  [3/3] Opening browser...
start "" "http://localhost:5173"

echo.
echo  ==========================================
echo   App is running at http://localhost:5173
echo   Admin page  :  http://localhost:5173//admin
echo   Password    :  123
echo  ==========================================
echo.
echo  Close the two black windows to stop the app.
echo.
pause
