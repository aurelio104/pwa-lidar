"""Medición en vivo - estima dimensiones desde depth + bbox."""

from fastapi import APIRouter, File, UploadFile, Form
from fastapi.responses import JSONResponse
import numpy as np
from PIL import Image
import io

router = APIRouter()


@router.post("/measure/dimensions")
async def measure_dimensions(
    file: UploadFile = File(),
    x1: float = Form(0.2),
    y1: float = Form(0.2),
    x2: float = Form(0.8),
    y2: float = Form(0.8),
    reference_cm: float = Form(10.0),
):
    """Estima dimensiones (ancho, alto, profundidad) en cm dado un rectángulo y referencia."""
    try:
        contents = await file.read()
        img = Image.open(io.BytesIO(contents)).convert("RGB")
        img_array = np.array(img)
        h, w = img_array.shape[:2]
        # Placeholder: depth + escala desde referencia
        px1 = int(x1 * w)
        py1 = int(y1 * h)
        px2 = int(x2 * w)
        py2 = int(y2 * h)
        width_px = abs(px2 - px1)
        height_px = abs(py2 - py1)
        scale = reference_cm / max(width_px, height_px, 1)
        return {
            "success": True,
            "shape": [h, w],
            "bbox_px": [px1, py1, px2, py2],
            "dimensions_cm": {
                "width": round(width_px * scale, 2),
                "height": round(height_px * scale, 2),
                "depth": round((width_px + height_px) * 0.3 * scale, 2),
            },
            "reference_cm": reference_cm,
            "message": "Depth-based measurement pending - using pixel scale",
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": str(e)},
        )
