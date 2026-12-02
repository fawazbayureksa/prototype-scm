# API Documentation

Base URL: `http://localhost:8000/api/v1`
Interactive Docs: `http://localhost:8000/docs` (Swagger UI) and `http://localhost:8000/redoc`

## Initial Endpoints

| Method | Path | Description | Integration Status |
|---|---|---|---|
| `GET` | `/api/v1/health` | Service, DB, and AI engine availability check | Live |
| `GET` | `/api/v1/monitoring/status` | Current AI worker process status | Live (`AIEngineClient`) |
| `POST` | `/api/v1/monitoring/start` | Launches `ai-engine` worker subprocess | Live (`AIEngineClient`) |
| `POST` | `/api/v1/monitoring/stop` | Stops running `ai-engine` worker subprocess | Live (`AIEngineClient`) |
| `GET` | `/api/v1/monitoring/statistics` | Aggregates real counts from `classroom_events.csv` | Live CSV aggregation; live FPS/stream metrics placeholder |
| `GET` | `/api/v1/monitoring/events` | Reads real activity transition events from CSV | Live (`classroom_events.csv`) |
| `GET` | `/api/v1/cameras` | Lists registered cameras from SQLAlchemy DB | DB live; RTSP health probing placeholder |
| `POST` | `/api/v1/cameras` | Registers a new camera in SQLAlchemy DB | DB live |
