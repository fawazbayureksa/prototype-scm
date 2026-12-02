# Architecture Overview

The **AI Classroom Monitoring** monorepo separates concerns into three independent applications plus shared contracts:

1. **`ai-engine/`** — Python computer vision service using OpenCV, Ultralytics YOLO (`yolo11n-pose.pt`, `yolo11n.pt`), and ByteTrack for person detection, tracking, knee-angle pose classification (`sitting` / `standing` / `unknown`), and CSV event persistence (`ai-engine/data/classroom_events.csv`).
2. **`backend/`** — FastAPI REST API (`/api/v1`) with Pydantic schemas, SQLAlchemy ORM (PostgreSQL-ready), CORS, structured logging, and `AIEngineClient` integration to start/stop the AI worker and read real event logs and statistics.
3. **`frontend/`** — Next.js (App Router, TypeScript, Tailwind CSS, shadcn/ui, Lucide React, TanStack Query, Recharts) organized by feature (`overview`, `monitoring`, `analytics`, `reports`, `cameras`).
4. **`shared/contracts/`** — JSON Schema definitions shared across services.
