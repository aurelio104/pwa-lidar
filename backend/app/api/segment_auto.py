"""Segmentación automática - detecta todos los objetos en imagen."""

from fastapi import APIRouter, File, UploadFile
from fastapi.responses import JSONResponse
import numpy as np
from PIL import Image
import io

router = APIRouter()


@router.post("/segment/auto")
async def segment_auto(file: UploadFile = File()):
    """Detecta y segmenta todos los objetos automáticamente (SAM auto)."""
    try:
        contents = await file.read()
        img = Image.open(io.BytesIO(contents)).convert("RGB")
        img_array = np.array(img)
        h, w = img_array.shape[:2]
        # Placeholder: SAM auto mask generator
        objects = [
            {"id": 1, "bbox": [0.1, 0.1, 0.5, 0.5], "confidence": 0.9},
        ]
        return {
            "success": True,
            "shape": [h, w],
            "objects": objects,
            "message": "SAM auto model pending - structure ready",
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": str(e)},
        )
