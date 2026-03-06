"""Segmentación - SAM 2 (self-hosted)."""

from fastapi import APIRouter, File, UploadFile, Form
from fastapi.responses import JSONResponse
import numpy as np
from PIL import Image
import io

router = APIRouter()


@router.post("/segment/image")
async def segment_image(
    file: UploadFile = File(),
    x: float = Form(0.5),
    y: float = Form(0.5),
):
    """Segmenta objeto en imagen dado punto de prompt."""
    try:
        contents = await file.read()
        img = Image.open(io.BytesIO(contents)).convert("RGB")
        img_array = np.array(img)
        h, w = img_array.shape[:2]
        return {
            "success": True,
            "shape": [h, w],
            "prompt": {"x": x, "y": y},
            "message": "Segment model pending - structure ready",
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": str(e)},
        )
