"""Detección de defectos y calidad visual."""

from fastapi import APIRouter, File, UploadFile
from fastapi.responses import JSONResponse
import numpy as np
from PIL import Image
import io

router = APIRouter()


@router.post("/detect-defects")
async def detect_defects(file: UploadFile = File()):
    """Detecta rayaduras, roturas, imperfecciones en imagen."""
    try:
        contents = await file.read()
        img = Image.open(io.BytesIO(contents)).convert("RGB")
        arr = np.array(img)
        h, w = arr.shape[:2]
        # Placeholder: modelo de detección pendiente
        gray = np.mean(arr, axis=2)
        variance = float(np.var(gray))
        quality_score = min(100, 100 - variance / 100)
        return {
            "success": True,
            "shape": [h, w],
            "quality_score": round(quality_score, 2),
            "defects": [],
            "message": "Defect detection model pending - quality score placeholder",
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": str(e)},
        )
