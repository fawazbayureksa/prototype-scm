"""CLI entrypoint for AI Classroom Monitoring."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

# Allow running directly via `python ai-engine/src/main.py` as well as `python -m src.main`
AI_ENGINE_ROOT = Path(__file__).resolve().parent.parent
if str(AI_ENGINE_ROOT) not in sys.path:
    sys.path.insert(0, str(AI_ENGINE_ROOT))

from src.config import EngineConfig
from src.workers.webcam_worker import run_webcam_worker


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="AI Classroom Monitoring Engine")
    parser.add_argument("--camera", default=None, help="Camera index (e.g. 0) or stream URL")
    parser.add_argument("--conf", type=float, default=None, help="Detection confidence threshold")
    parser.add_argument("--imgsz", type=int, default=None, help="YOLO inference image size")
    parser.add_argument("--headless", action="store_true", help="Disable OpenCV GUI window")
    parser.add_argument("--max-frames", type=int, default=None, help="Stop after N frames")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    defaults = EngineConfig()

    camera_source: int | str = defaults.camera_source
    if args.camera is not None:
        camera_source = int(args.camera) if args.camera.isdigit() else args.camera

    config = EngineConfig(
        camera_source=camera_source,
        confidence=args.conf if args.conf is not None else defaults.confidence,
        imgsz=args.imgsz if args.imgsz is not None else defaults.imgsz,
        headless=args.headless or defaults.headless,
    )
    run_webcam_worker(config=config, max_frames=args.max_frames)


if __name__ == "__main__":
    main()
