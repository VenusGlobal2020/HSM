from fastapi import FastAPI, UploadFile, File, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import numpy as np
import cv2
import os
import logging
from dotenv import load_dotenv
from typing import List
from app.face_model import face_app

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("hsm-face-service")

app = FastAPI(
    title="HSM Face Recognition Service",
    description="Generates face embeddings for the HSM (History Sheeter Management) platform using InsightFace.",
    version="1.0.0",
)

# ======================
# CORS
# ======================
# ALLOWED_ORIGINS should be a comma separated list of the exact frontend/
# backend origins allowed to call this service, e.g.:
#   ALLOWED_ORIGINS=http://localhost:5173,https://your-backend-domain.com
# Falling back to common local-dev origins keeps `npm run dev` working out
# of the box, while a misconfigured/empty value in production no longer
# silently blocks every browser request the way `"".split(",")` used to.
_default_origins = "http://localhost:5173,http://localhost:4000,http://127.0.0.1:5173"
origins = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", _default_origins).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT"],
    allow_headers=["*"],
)

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/jpg", "application/octet-stream"}
MAX_IMAGE_BYTES = 8 * 1024 * 1024  # 8MB safety cap per image


def _decode_image(image_bytes: bytes):
    """Decode raw bytes into an OpenCV BGR image, or None if invalid."""
    if not image_bytes or len(image_bytes) > MAX_IMAGE_BYTES:
        return None
    img_array = np.frombuffer(image_bytes, np.uint8)
    return cv2.imdecode(img_array, cv2.IMREAD_COLOR)


def _l2_normalize(vec: np.ndarray) -> np.ndarray:
    norm = np.linalg.norm(vec)
    if norm == 0:
        return vec
    return vec / norm


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    # Make sure a model/OpenCV crash never leaks a raw stack trace to the
    # caller (and never crashes the worker) - always respond with clean JSON.
    logger.exception("Unhandled error while processing %s", request.url.path)
    return JSONResponse(status_code=500, content={"detail": "Face service internal error"})


# ======================
# HEALTH CHECK
# ======================
@app.get("/")
def root():
    return {"service": "HSM Face Recognition Service", "status": "ok"}


@app.get("/health")
def health():
    return {"status": "ok"}


# ======================
# GENERATE EMBEDDING (single face, used for face-search queries)
# ======================
@app.post("/embedding")
async def generate_embedding(file: UploadFile = File(...)):
    image_bytes = await file.read()
    img = _decode_image(image_bytes)

    if img is None:
        raise HTTPException(status_code=400, detail="Invalid image data")

    faces = face_app.get(img)

    if len(faces) == 0:
        raise HTTPException(status_code=400, detail="No face detected")

    if len(faces) > 1:
        raise HTTPException(status_code=400, detail="Multiple faces detected")

    embedding = faces[0].embedding.tolist()

    return {
        "embedding": embedding,
        "dimension": len(embedding),
    }


# ======================
# GENERATE AVERAGE EMBEDDING (5 angles, used when registering a new HS)
# ======================
@app.post("/embedding/average")
async def generate_average_embedding(files: List[UploadFile] = File(...)):
    if len(files) != 5:
        raise HTTPException(status_code=400, detail="Exactly 5 face images are required")

    embeddings = []

    for file in files:
        image_bytes = await file.read()
        img = _decode_image(image_bytes)

        if img is None:
            raise HTTPException(status_code=400, detail="Invalid image data")

        faces = face_app.get(img)

        if len(faces) == 0:
            raise HTTPException(status_code=400, detail="No face detected in one of the images")

        if len(faces) > 1:
            raise HTTPException(status_code=400, detail="Multiple faces detected in one of the images")

        embeddings.append(_l2_normalize(faces[0].embedding))

    avg_embedding = _l2_normalize(np.mean(embeddings, axis=0))

    return {"embedding": avg_embedding.tolist()}


# ======================
# GENERATE EMBEDDING (lenient - used for relatives/co-accused/guarantor
# photos in a dossier, where "no face found" should not fail the request)
# ======================
@app.post("/embedding/raw")
async def generate_embedding_raw(file: UploadFile = File(...)):
    image_bytes = await file.read()
    img = _decode_image(image_bytes)

    if img is None:
        return {"embedding": None, "message": "Could not decode image"}

    faces = face_app.get(img)

    if len(faces) == 0:
        # Return null so the backend knows no usable face was found.
        return {"embedding": None, "message": "No face found"}

    # If more than one face is present, use the largest (closest to camera).
    largest = max(faces, key=lambda f: (f.bbox[2] - f.bbox[0]) * (f.bbox[3] - f.bbox[1]))
    embedding = largest.embedding.tolist()

    return {"embedding": embedding}
