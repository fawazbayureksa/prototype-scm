# Development Guide

## AI Engine
```bash
cd ai-engine
../venv/Scripts/python.exe -m pytest tests -v
../venv/Scripts/python.exe -m src.main
```

## Backend (FastAPI)
```bash
cd backend
.venv/Scripts/python.exe -m pytest tests -v
.venv/Scripts/uvicorn.exe app.main:app --reload --port 8000
```

## Frontend (Next.js)
```bash
cd frontend
npm run dev
```
