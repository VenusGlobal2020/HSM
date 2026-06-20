import os
from dotenv import load_dotenv
from insightface.app import FaceAnalysis

load_dotenv()

# Model name can be overridden via env var. "buffalo_l" gives the best
# accuracy; "buffalo_s" is a smaller/faster alternative if you are running
# on very limited CPU hardware.
FACE_MODEL_NAME = os.getenv("FACE_MODEL_NAME", "buffalo_l")

# Detector input size - smaller is faster but may miss small/far-away
# faces. 640x640 (insightface's default) is accurate but noticeably slower
# on CPU; 320x320 is a good speed/accuracy balance for headshot-style photos
# such as ID photos and attendance selfies.
FACE_DET_SIZE = int(os.getenv("FACE_DET_SIZE", "320"))

face_app = FaceAnalysis(
    name=FACE_MODEL_NAME,
    providers=["CPUExecutionProvider"],
    # Only load the detection + recognition models. By default InsightFace's
    # FaceAnalysis also loads landmark and gender/age models which this
    # service never uses - skipping them roughly halves both model load
    # time and the per-request inference time on CPU.
    allowed_modules=["detection", "recognition"],
)

face_app.prepare(ctx_id=0, det_size=(FACE_DET_SIZE, FACE_DET_SIZE))
