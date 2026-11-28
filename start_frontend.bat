@echo off
echo ============================================
echo   CareerPilot Frontend Setup ^& Start
echo ============================================

cd /d c:\Users\Omguj\Downloads\AiCarrer\frontend

echo [1/2] Installing npm packages...
npm install

echo [2/2] Starting frontend...
echo.
echo  App: http://localhost:3000
echo.
npm run dev
