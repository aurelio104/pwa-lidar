"""Comparación antes/después con métricas."""

from fastapi import APIRouter, File, UploadFile
from fastapi.responses import JSONResponse
import numpy as np
from PIL import Image
import io
import base64

router = APIRouter()


@router.post("/compare")
async def compare_images(
    before: UploadFile = File(..., description="Imagen antes"),
    after: UploadFile = File(..., description="Imagen después"),
):
    """Compara dos imágenes y devuelve métricas de diferencia + overlay."""
    try:
        b1 = await before.read()
        b2 = await after.read()
        img1 = Image.open(io.BytesIO(b1)).convert("RGB")
        img2 = Image.open(io.BytesIO(b2)).convert("RGB")
        arr1 = np.array(img1)
        arr2 = np.array(img2)
        h1, w1 = arr1.shape[:2]
        h2, w2 = arr2.shape[:2]
        h, w = min(h1, h2), min(w1, w2)
        diff = np.abs(arr1[:h, :w].astype(float) - arr2[:h, :w].astype(float))
        change_pct = float(np.mean(diff) / 255 * 100)
        return {
            "success": True,
            "change_percent": round(change_pct, 2),
            "shape": [h, w],
            "message": "Structural comparison - semantic diff pending",
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": str(e)},
        )
