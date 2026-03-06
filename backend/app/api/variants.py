"""Generación de variantes de producto (colores, fondos)."""

from fastapi import APIRouter, File, UploadFile, Form
from fastapi.responses import JSONResponse
import numpy as np
from PIL import Image
import io
import base64

router = APIRouter()


@router.post("/variants/generate")
async def generate_variants(
    file: UploadFile = File(),
    style: str = Form("color"),  # color | background | both
    num_variants: int = Form(3),
):
    """Genera variantes de la imagen (colores, fondos)."""
    try:
        contents = await file.read()
        img = Image.open(io.BytesIO(contents)).convert("RGB")
        arr = np.array(img)
        h, w = arr.shape[:2]
        variants = []
        for i in range(min(num_variants, 5)):
            # Placeholder: IA generativa pendiente
            out = arr.copy()
            if style in ("color", "both"):
                out = (out.astype(float) * (0.9 + i * 0.1)).clip(0, 255).astype(np.uint8)
            pil = Image.fromarray(out, "RGB")
            buf = io.BytesIO()
            pil.save(buf, format="JPEG", quality=90)
            b64 = base64.b64encode(buf.getvalue()).decode()
            variants.append({"id": i + 1, "image_base64": b64})
        return {
            "success": True,
            "variants": variants,
            "message": "Generative model pending - placeholder variants",
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": str(e)},
        )
