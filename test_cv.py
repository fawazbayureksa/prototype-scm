import cv2

print("Versi OpenCV:", cv2.__version__)


# img = cv2.imread("1.jpg")
# cv2.imshow("Hasil Gambar", img)
# cv2.waitKey(0)
# cv2.destroyAllWindows()


# from ultralytics import YOLO

# model = YOLO("yolo11n.pt")

# cap = cv2.VideoCapture(0)

# while cap.isOpened():
#     success, frame = cap.read()

#     if not success:
#         break

#     results = model(frame, classes=[0], verbose=False)

#     annotated_frame = results[0].plot()

#     cv2.imshow(
#         "Smart Classroom Monitoring System - PROTOTYPE",
#         annotated_frame
#     )

#     if cv2.waitKey(1) & 0xFF == ord("q"):
#         break

# cap.release()
# cv2.destroyAllWindows()


# import cv2
import time
import csv
import os
import math
from datetime import datetime
from collections import deque, Counter
from ultralytics import YOLO

# =========================
# CONFIGURATION
# =========================

CAMERA_ID = 0
CONFIDENCE = 0.40
SUMMARY_INTERVAL = 300  # 5 minutes
EVENT_FILE = "classroom_events.csv"

model = YOLO("yolo11n-pose.pt")
cap = cv2.VideoCapture(CAMERA_ID)

# COCO keypoint indexes
LEFT_HIP = 11
RIGHT_HIP = 12
LEFT_KNEE = 13
RIGHT_KNEE = 14
LEFT_ANKLE = 15
RIGHT_ANKLE = 16

last_status = {}
activity_events = deque()
activity_seconds = Counter()

session_start = time.time()
last_summary = session_start
last_frame_time = time.time()

# =========================
# CSV
# =========================

if not os.path.exists(EVENT_FILE):
    with open(EVENT_FILE, "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow([
            "timestamp",
            "person_id",
            "activity",
            "event"
        ])


def save_event(person_id, activity, event):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    with open(EVENT_FILE, "a", newline="") as f:
        writer = csv.writer(f)
        writer.writerow([
            timestamp,
            person_id,
            activity,
            event
        ])


# =========================
# POSE CLASSIFICATION
# =========================

def calculate_angle(a, b, c):
    """
    Calculate angle ABC (at point B).
    """
    ba = (a[0] - b[0], a[1] - b[1])
    bc = (c[0] - b[0], c[1] - b[1])

    dot = ba[0] * bc[0] + ba[1] * bc[1]

    norm_ba = math.hypot(*ba)
    norm_bc = math.hypot(*bc)

    if norm_ba == 0 or norm_bc == 0:
        return None

    cosine = dot / (norm_ba * norm_bc)
    cosine = max(-1, min(1, cosine))

    return math.degrees(math.acos(cosine))


def classify_activity(keypoints, scores):
    """
    Estimate sitting / standing from knee angles.
    Requires visible hips, knees and ankles.
    """

    required = [
        LEFT_HIP, RIGHT_HIP,
        LEFT_KNEE, RIGHT_KNEE,
        LEFT_ANKLE, RIGHT_ANKLE
    ]

    if any(scores[i] < 0.35 for i in required):
        return "unknown"

    left_angle = calculate_angle(
        keypoints[LEFT_HIP],
        keypoints[LEFT_KNEE],
        keypoints[LEFT_ANKLE]
    )

    right_angle = calculate_angle(
        keypoints[RIGHT_HIP],
        keypoints[RIGHT_KNEE],
        keypoints[RIGHT_ANKLE]
    )

    angles = [
        a for a in [left_angle, right_angle]
        if a is not None
    ]

    if not angles:
        return "unknown"

    avg_angle = sum(angles) / len(angles)

    if avg_angle > 150:
        return "standing"

    if avg_angle < 125:
        return "sitting"

    return "unknown"


# =========================
# SUMMARY
# =========================

def generate_summary(now):
    window_start = now - SUMMARY_INTERVAL

    recent_events = [
        event for event in activity_events
        if event["time"] >= window_start
    ]

    people = [
        event["count"] for event in recent_events
    ]

    avg_people = (
        sum(people) / len(people)
        if people else 0
    )

    print("\n" + "=" * 45)
    print("CLASSROOM ACTIVITY SUMMARY")
    print(datetime.now().strftime("%H:%M:%S"))
    print("=" * 45)

    print(f"Average detected people: {avg_people:.1f}")
    print(f"Total activity events: {len(recent_events)}")

    print("\nActivity distribution:")

    for activity, seconds in activity_seconds.items():
        print(f"{activity}: {seconds:.1f} seconds")

    print("=" * 45 + "\n")

    # Reset summary counters
    activity_seconds.clear()


# =========================
# MAIN MONITORING
# =========================

if not cap.isOpened():
    raise RuntimeError("Cannot open webcam")

print("Classroom monitoring started.")
print("Press Q to exit.")

while True:

    success, frame = cap.read()

    if not success:
        break

    now = time.time()
    delta = min(now - last_frame_time, 1.0)
    last_frame_time = now

    results = model.track(
        frame,
        persist=True,
        tracker="bytetrack.yaml",
        classes=[0],
        conf=CONFIDENCE,
        verbose=False
    )

    result = results[0]

    detected_people = 0
    sitting_count = 0
    standing_count = 0
    unknown_count = 0

    current_ids = set()

    if result.boxes is not None and result.keypoints is not None:

        boxes = result.boxes
        poses = result.keypoints

        if boxes.id is not None:

            track_ids = boxes.id.int().cpu().tolist()
            pose_data = poses.data.cpu().numpy()

            for i, person_id in enumerate(track_ids):

                current_ids.add(person_id)
                detected_people += 1

                keypoints = pose_data[i][:, :2]
                scores = pose_data[i][:, 2]

                activity = classify_activity(
                    keypoints,
                    scores
                )

                if activity == "sitting":
                    sitting_count += 1

                elif activity == "standing":
                    standing_count += 1

                else:
                    unknown_count += 1

                # Detect activity transitions
                previous = last_status.get(person_id)

                if previous != activity:

                    if activity != "unknown":
                        save_event(
                            person_id,
                            activity,
                            "activity_changed"
                        )

                    last_status[person_id] = activity

                # Draw person ID and activity
                x1, y1, x2, y2 = (
                    boxes.xyxy[i].int().cpu().tolist()
                )

                cv2.rectangle(
                    frame,
                    (x1, y1),
                    (x2, y2),
                    (255, 0, 0),
                    2
                )

                cv2.putText(
                    frame,
                    f"ID {person_id}: {activity}",
                    (x1, max(y1 - 10, 20)),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.6,
                    (0, 255, 0),
                    2
                )

                if activity != "unknown":
                    activity_seconds[activity] += delta

    # Record monitoring snapshot
    activity_events.append({
        "time": now,
        "count": detected_people
    })

    # Remove old events
    while (
        activity_events
        and activity_events[0]["time"] < now - SUMMARY_INTERVAL
    ):
        activity_events.popleft()

    # Dashboard overlay
    cv2.putText(
        frame,
        f"People: {detected_people}",
        (20, 35),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.8,
        (255, 255, 255),
        2
    )

    cv2.putText(
        frame,
        f"Sitting: {sitting_count}",
        (20, 70),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.7,
        (0, 255, 0),
        2
    )

    cv2.putText(
        frame,
        f"Standing: {standing_count}",
        (20, 105),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.7,
        (0, 165, 255),
        2
    )

    cv2.putText(
        frame,
        f"Unknown: {unknown_count}",
        (20, 140),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.7,
        (200, 200, 200),
        2
    )

    cv2.imshow("AI Classroom Monitoring", frame)

    # Generate summary every 5 minutes
    if now - last_summary >= SUMMARY_INTERVAL:
        generate_summary(now)
        last_summary = now

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()

