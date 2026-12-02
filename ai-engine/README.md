# AI Engine — Classroom Computer Vision

Modular Python Computer Vision engine for real-time person detection, ByteTrack tracking, YOLO Pose estimation, and sitting/standing activity classification.

## Structure

- `src/config.py` — Environment-driven configuration (`EngineConfig`)
- `src/capture/` — OpenCV `VideoCaptureSource`
- `src/detection/` — YOLO person detector (`yolo11n.pt`)
- `src/tracking/` — YOLO Pose + ByteTrack tracker (`yolo11n-pose.pt`)
- `src/pose/` — COCO keypoint constants and angle math
- `src/classification/` — Sitting/standing activity classifier
- `src/analytics/` — CSV event store and periodic summary tracker
- `src/pipeline/` — `ClassroomMonitoringPipeline`
- `src/workers/` — Runnable worker wrappers
- `src/main.py` — CLI entrypoint

## Running

```bash
cd ai-engine
python -m src.main
# Or headless:
python -m src.main --headless
```

## Testing

```bash
cd ai-engine
pytest
```
