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

## 5. Environment Setup

Copy the `.env.example` file in each application if you need custom overrides:

```powershell
Copy-Item ai-engine/.env.example ai-engine/.env
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env.local
```

## 6. Running Each Application

### AI Engine (Webcam Monitoring)
```powershell
# From monorepo root (using existing CV environment)
cd ai-engine
..\venv\Scripts\python.exe -m src.main
# Press Q in the OpenCV window to exit, or run headless:
..\venv\Scripts\python.exe -m src.main --headless
```

### FastAPI Backend
```powershell
# From monorepo root
backend\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --reload --port 8000
```
- Swagger UI: `http://127.0.0.1:8000/docs`

### Next.js Frontend
```powershell
cd frontend
npm run dev
```
- Dashboard: `http://localhost:3000`

### Docker Compose (Application Services)
```powershell
docker compose up --build
```
> Note: `ai-engine` is intentionally kept local by default so webcam hardware access remains straightforward.

## 7. Communication & Streaming Architecture

Video and monitoring data use separate channels:

- **Video Streaming**: Dedicated MJPEG stream endpoint (`GET /api/v1/streams/{camera_id}/mjpeg`) backed by `VideoStreamProvider` (`backend/app/streaming/base.py`), with `WebRtcStreamPlaceholder` reserved for future WebRTC integration. Video frames are **never** sent over WebSocket.
- **Monitoring Events & Commands**:
  - REST (`/api/v1/monitoring/start`, `/stop`, `/status`, `/statistics`, `/events`, `/cameras`) for commands and historical data.
  - WebSocket (`WS /api/v1/ws/monitoring`) for real-time structured JSON status, statistics, and activity events.

## 8. Future RTSP Integration Preparation

- `ai-engine/src/capture/camera.py` (`VideoCaptureSource`) accepts both integer webcam indices (`0`) and string stream URLs (`rtsp://...`), configurable via `AI_CAMERA_ID` or `--camera`.
- `backend/app/models/camera.py` and `/api/v1/cameras` store camera `source` URLs in SQLAlchemy (PostgreSQL-ready) for multi-camera RTSP worker orchestration.
