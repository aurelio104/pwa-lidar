"""Estimación de profundidad - Depth Anything V2 (self-hosted)."""

from fastapi import APIRouter, File, UploadFile
from fastapi.responses import JSONResponse
import numpy as np
from PIL import Image
import io

router = APIRouter()


@router.post("/depth/estimate")
async def estimate_depth(file: UploadFile = File()):
    """Estima mapa de profundidad desde imagen."""
    try:
        contents = await file.read()
        img = Image.open(io.BytesIO(contents)).convert("RGB")
        img_array = np.array(img)
        h, w = img_array.shape[:2]
        depth_map = np.zeros((h, w), dtype=np.float32)
        depth_map[:] = 0.5
        return {
            "success": True,
            "shape": [h, w],
            "depth_min": 0.0,
            "depth_max": 1.0,
            "message": "Depth model pending - structure ready",
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": str(e)},
        )
