@echo off
echo Starting AI Agent Platform (Local Mode)...

start cmd /k "cd Backend && pip install -r requirements.txt && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
start cmd /k "cd Frontend && npm install && npm run dev -- --host"

echo Servers starting...
echo Backend: http://localhost:8000/docs
echo Frontend: http://localhost:5173
pause
