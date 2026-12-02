"""Video capture sources for the AI engine."""

from __future__ import annotations

import cv2


class VideoCaptureSource:
    """Wrapper around OpenCV VideoCapture for webcam or stream input."""

    def __init__(self, source: int | str = 0) -> None:
        self.source = source
        self._cap: cv2.VideoCapture | None = None

    def open(self) -> None:
        self._cap = cv2.VideoCapture(self.source)
        if not self._cap.isOpened():
            raise RuntimeError(f"Cannot open video source: {self.source}")

    def read(self) -> tuple[bool, object]:
        if self._cap is None:
            raise RuntimeError("VideoCaptureSource must be opened before reading.")
        return self._cap.read()

    def is_opened(self) -> bool:
        return self._cap is not None and self._cap.isOpened()

    def release(self) -> None:
        if self._cap is not None:
            self._cap.release()
            self._cap = None

    def __enter__(self) -> "VideoCaptureSource":
        self.open()
        return self

    def __exit__(self, exc_type, exc_val, exc_tb) -> None:
        self.release()
