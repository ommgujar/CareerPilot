@echo off
echo ============================================
echo   CareerPilot Backend Setup ^& Start
echo ============================================

cd /d c:\Users\Omguj\Downloads\AiCarrer\backend

echo [1/4] Creating virtual environment...
python -m venv venv

echo [2/4] Activating venv ^& upgrading pip...
call venv\Scripts\activate.bat
python -m pip install --upgrade pip

echo [3/4] Installing dependencies...
pip install --trusted-host pypi.org --trusted-host files.pythonhosted.org -r requirements.txt

echo [4/4] Starting backend server...
echo.
echo  API:  http://localhost:8000
echo  Docs: http://localhost:8000/docs
echo.
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
