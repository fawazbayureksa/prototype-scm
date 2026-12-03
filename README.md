# AI Classroom Monitoring System (`prototype-scm`)

A scalable monorepo for real-time classroom activity monitoring using Computer Vision (OpenCV + Ultralytics YOLO Pose + ByteTrack), a FastAPI control/API layer, and a Next.js + TypeScript dashboard.

## 1. Architecture Overview

The system separates responsibilities across three independent applications and a shared contracts layer:

- **`ai-engine/`** — Pure Python computer vision pipeline. Reads video frames from webcam (or future RTSP CCTV streams), runs YOLO person detection/pose estimation and ByteTrack ID tracking, classifies `sitting` / `standing` / `unknown`, emits structured activity events, and computes 5-minute and 10-minute activity summaries independently of HTTP request handling.
- **`backend/`** — FastAPI REST + WebSocket API (`/api/v1`) with Pydantic schemas, SQLAlchemy ORM (PostgreSQL-ready), CORS, logging, and an `AIEngineClient` adapter that manages the AI worker and reads real event logs.
- **`frontend/`** — Next.js (App Router, TypeScript, Tailwind CSS, shadcn/ui, Lucide React, TanStack Query, Recharts) structured by domain feature (`overview`, `monitoring`, `analytics`, `reports`, `cameras`).
- **`shared/contracts/`** — Canonical JSON Schemas for events and domain models.

## 2. Folder Structure

```text
prototype-scm/
├── frontend/                 # Next.js + TypeScript dashboard
├── backend/                  # FastAPI REST, WebSocket & MJPEG streaming
├── ai-engine/                # Python CV engine (models/, assets/, data/, src/)
├── shared/contracts/         # Canonical JSON Schemas (events/, schemas/)
├── infrastructure/           # Dockerfiles, Nginx config, helper scripts
├── docs/                     # Architecture, API, and development guides
├── docker-compose.yml        # Postgres + Backend + Frontend services
└── AGENTS.md                 # Monorepo conventions and verification commands
```

## 3. Technology Stack

- **AI Engine**: Python 3.12, OpenCV, Ultralytics YOLO (`yolo11n-pose.pt`, `yolo11n.pt`), ByteTrack, NumPy
- **Backend**: FastAPI, Uvicorn, Pydantic v2, SQLAlchemy 2, PostgreSQL (`psycopg`), WebSockets
- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Lucide React, TanStack Query, Recharts

## 4. Installation Requirements

- Python `3.12+`
- Node.js `20.19+` or `22+` and `npm`
- Webcam (for live local monitoring) or PostgreSQL (optional; SQLite is used by default for local dev)

### macOS Prerequisites

```bash
# Xcode Command Line Tools (required for some Python/Node native builds)
xcode-select --install

# Python 3.12 and Node.js 22 (Homebrew)
brew install python@3.12 node@22
# Optional: make Homebrew's Node available on PATH
echo 'export PATH="/opt/homebrew/opt/node@22/bin:$PATH"' >> ~/.zshrc && source ~/.zshrc

# Verify
python3.12 --version && node --version && npm --version
```

> macOS blocks webcam access by default. When you first run the AI engine, allow camera access for your terminal app (Terminal/iTerm/VS Code) under **System Settings → Privacy & Security → Camera**, then restart the terminal.

## 5. Environment Setup

Copy the `.env.example` file in each application if you need custom overrides:

```bash
# macOS / Linux
cp ai-engine/.env.example ai-engine/.env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

```powershell
# Windows PowerShell
Copy-Item ai-engine/.env.example ai-engine/.env
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env.local
```

> On macOS the backend only auto-detects Windows virtualenv paths when it launches the AI engine. If you create the venv at the paths used below (`./venv` for the AI engine), add this to `backend/.env` so the API can start the worker:
>
> ```dotenv
> AI_ENGINE_PYTHON="../venv/bin/python"
> ```
>
> (`AI_ENGINE_PYTHON` is resolved relative to `ai-engine/`, so `../venv/bin/python` points at the monorepo-root venv.) For the frontend, set `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1` in `frontend/.env.local`.

## 6. Installation (macOS)

Run these once from the monorepo root:

```bash
# AI Engine virtualenv (monorepo root, mirrors the Windows layout)
python3.12 -m venv venv
source venv/bin/activate
python -m pip install --upgrade pip
pip install -r ai-engine/requirements.txt
deactivate

# Backend virtualenv
python3.12 -m venv backend/.venv
source backend/.venv/bin/activate
python -m pip install --upgrade pip
pip install -r backend/requirements.txt
deactivate

# Frontend dependencies
cd frontend && npm ci && cd ..
```

Model weights (`ai-engine/models/yolo11n-pose.pt`, `ai-engine/models/yolo11n.pt`) are already included, so no extra download is needed. Ultralytics may still create a `.ultralytics/` cache on first run.

Verify the setup (optional but recommended):

```bash
# AI Engine tests
source venv/bin/activate
python -m pytest ai-engine/tests -q
deactivate

# Backend tests
source backend/.venv/bin/activate
python -m pytest backend/tests -q
deactivate

# Frontend lint + production build
cd frontend && npm run lint && npm run build && cd ..
```

## 7. Running Each Application

Use three separate terminal windows (or tabs), one per application, and keep them running together. Start the backend first, then the frontend, then start monitoring from the dashboard or `POST /api/v1/monitoring/start` (which launches the engine using `AI_ENGINE_PYTHON`).

### AI Engine (Webcam Monitoring)

```bash
# macOS / Linux — from monorepo root, using the root venv
source venv/bin/activate
cd ai-engine
python -m src.main
# Press Q in the OpenCV window to exit, or run headless:
python -m src.main --headless

# Override the camera or confidence threshold
python -m src.main --camera 1 --conf 0.5
```

```powershell
# Windows — from monorepo root (using existing CV environment)
cd ai-engine
..\venv\Scripts\python.exe -m src.main
# Press Q in the OpenCV window to exit, or run headless:
..\venv\Scripts\python.exe -m src.main --headless
```

> The AI engine reads plain OS environment variables (it does not auto-load `.env`). Use CLI flags such as `--camera`, or `export AI_CAMERA_ID=1` before running. On macOS the first run triggers a camera-permission prompt.

### FastAPI Backend

```bash
# macOS / Linux — from monorepo root
source backend/.venv/bin/activate
uvicorn app.main:app --app-dir backend --reload --port 8000
```

```powershell
# Windows — from monorepo root
backend\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --reload --port 8000
```

- Swagger UI: `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/api/v1/health`

### Next.js Frontend

```bash
# macOS / Linux / Windows (PowerShell)
cd frontend
npm run dev
```

- Dashboard: `http://localhost:3000`

### Docker Compose (Application Services)

```bash
# macOS / Linux / Windows (PowerShell)
docker compose up --build
```

> Note: `ai-engine` is intentionally kept local by default so webcam hardware access remains straightforward on macOS (Docker Desktop does not pass through the Mac webcam).

## 8. Communication & Streaming Architecture

Video and monitoring data use separate channels:

- **Video Streaming**: Dedicated MJPEG stream endpoint (`GET /api/v1/streams/{camera_id}/mjpeg`) backed by `VideoStreamProvider` (`backend/app/streaming/base.py`), with `WebRtcStreamPlaceholder` reserved for future WebRTC integration. Video frames are **never** sent over WebSocket.
- **Monitoring Events & Commands**:
  - REST (`/api/v1/monitoring/start`, `/stop`, `/status`, `/statistics`, `/events`, `/cameras`) for commands and historical data.
  - WebSocket (`WS /api/v1/ws/monitoring`) for real-time structured JSON status, statistics, and activity events.

## 9. Future RTSP Integration Preparation

- `ai-engine/src/capture/camera.py` (`VideoCaptureSource`) accepts both integer webcam indices (`0`) and string stream URLs (`rtsp://...`), configurable via `AI_CAMERA_ID` or `--camera`.
- `backend/app/models/camera.py` and `/api/v1/cameras` store camera `source` URLs in SQLAlchemy (PostgreSQL-ready) for multi-camera RTSP worker orchestration.
