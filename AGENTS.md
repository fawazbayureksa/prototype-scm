# AGENTS.md

Instructions for AI coding agents working in the **AI Classroom Monitoring (`prototype-scm`)** monorepo.

## 1. Architecture & Boundaries

This repository is a three-application monorepo. Respect strict separation of responsibilities:

- `ai-engine/` — Pure Python Computer Vision (OpenCV, Ultralytics YOLO, ByteTrack).
  - Do not import FastAPI or web framework code here.
  - Keep detection, tracking, pose math, classification, analytics, and pipeline orchestration in their respective `src/` submodules.
  - Model weights live in `ai-engine/models/`; sample assets in `ai-engine/assets/`; CSV/runtime data in `ai-engine/data/`.
- `backend/` — FastAPI REST API (`/api/v1`), Pydantic schemas, SQLAlchemy ORM (PostgreSQL-ready), and `ai-engine` integration.
  - Never fabricate or mock AI detection results in production endpoints. Read real events/status from `ai-engine` or clearly mark unimplemented capabilities.
  - Follow `endpoints -> services -> repositories / integrations` layering.
- `frontend/` — Next.js (App Router, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Recharts).
  - Use feature-based architecture under `src/features/<feature>/` (`overview`, `monitoring`, `analytics`, `reports`, `cameras`).
  - Keep shared UI primitives in `src/components/ui/`, API transport in `src/services/`, and domain contracts aligned with `shared/contracts/`.
- `shared/contracts/` — Canonical JSON Schemas for events and domain models. Update these when changing cross-service payloads.

## 2. Verification Commands

Run the relevant test/check suite after modifying an application:

- **AI Engine**: `venv\Scripts\python.exe -m pytest ai-engine/tests -v`
- **Backend**: `backend\.venv\Scripts\python.exe -m pytest backend/tests -v`
- **Frontend**: `cd frontend && npm run lint && npm run build`

## 3. Environment & Security Rules

- Never commit `.env`, `.venv/`, `venv/`, `node_modules/`, or `*.db` files.
- Copy `.env.example` to `.env` for local overrides.
- Preserve existing model weights (`yolo11n-pose.pt`, `yolo11n.pt`) and CSV headers (`timestamp,person_id,activity,event`).


## No AI-slop comments

Do not write or generate AI-slop comments in code:

- No comments that just restate the code (e.g. `// Filter helper list by search query`, `// Derive selected helper`).
- No decorative section markers (e.g. `{/* Field 1 */}`, `{/* Row 1 */}`, `{/* Card 1 */}`, `// BUFFER_REPLENISHMENT`).
- No emoji markers (✨, 🚀, 🔥, ✅, etc.).
- No commented-out dead code blocks.

When you remove dead code, delete it — do not leave it in a comment. The only acceptable comments are ones that explain non-obvious intent, edge cases, or decisions (e.g. `ponytail:` notes), never ones that describe what the surrounding code visibly does.
