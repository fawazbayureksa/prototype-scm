"""API v1 integration tests for the FastAPI backend."""

from __future__ import annotations

import sys
from pathlib import Path

from fastapi.testclient import TestClient

BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.core.database import Base, engine
from app.main import app


def setup_module() -> None:
    Base.metadata.create_all(bind=engine)


def test_health_endpoint() -> None:
    with TestClient(app) as client:
        resp = client.get("/api/v1/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["database"] == "connected"
    assert data["ai_engine_available"] is True


def test_monitoring_status_events_and_statistics() -> None:
    with TestClient(app) as client:
        status_resp = client.get("/api/v1/monitoring/status")
        assert status_resp.status_code == 200
        assert status_resp.json()["status"] in {"idle", "running", "error"}

        events_resp = client.get("/api/v1/monitoring/events")
        assert events_resp.status_code == 200
        assert "events" in events_resp.json()

        stats_resp = client.get("/api/v1/monitoring/statistics")
        assert stats_resp.status_code == 200
        stats = stats_resp.json()
        assert "activity_counts" in stats
        assert stats["is_placeholder"] is False


def test_cameras_create_and_list() -> None:
    with TestClient(app) as client:
        create_resp = client.post(
            "/api/v1/cameras",
            json={"name": "Room 101", "source": "0", "location": "Building A"},
        )
        assert create_resp.status_code == 201
        created = create_resp.json()
        assert created["name"] == "Room 101"

        list_resp = client.get("/api/v1/cameras")
        assert list_resp.status_code == 200
        cameras = list_resp.json()["cameras"]
        assert any(cam["id"] == created["id"] for cam in cameras)


def test_streaming_and_websocket_endpoints() -> None:
    with TestClient(app) as client:
        with client.stream("GET", "/api/v1/streams/CAM-001/mjpeg") as stream_resp:
            assert stream_resp.status_code in {200, 503}

        with client.websocket_connect("/api/v1/ws/monitoring") as ws:
            msg = ws.receive_json()
            assert "status" in msg
            assert "statistics" in msg
            assert "recent_events" in msg
