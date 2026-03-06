"""Image to 3D - TripoSR, Zero123 (una foto -> mesh 3D)."""

from fastapi import APIRouter, File, UploadFile
from fastapi.responses import JSONResponse
import numpy as np
from PIL import Image
import io
import base64

router = APIRouter()


@router.post("/image-to-3d")
async def image_to_3d(file: UploadFile = File()):
    """Convierte una sola imagen en modelo 3D (mesh GLB)."""
    try:
        contents = await file.read()
        img = Image.open(io.BytesIO(contents)).convert("RGB")
        img_array = np.array(img)
        h, w = img_array.shape[:2]
        # Placeholder: TripoSR/Zero123 pendiente
        return {
            "success": True,
            "shape": [h, w],
            "mesh_base64": None,
            "message": "TripoSR model pending - structure ready",
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": str(e)},
        )
