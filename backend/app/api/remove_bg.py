"""Remove background - para e-commerce y fondos transparentes."""

from fastapi import APIRouter, File, UploadFile, Form
from fastapi.responses import JSONResponse
import numpy as np
from PIL import Image
import io
import base64

router = APIRouter()

_rembg_available = False
try:
    from rembg import remove as rembg_remove
    _rembg_available = True
except ImportError:
    pass


@router.post("/remove-background")
async def remove_background(
    file: UploadFile = File(),
    background: str = Form("transparent"),  # transparent | white | gradient
):
    """Elimina el fondo y devuelve PNG con alpha o fondo solicitado."""
    try:
        contents = await file.read()
        img = Image.open(io.BytesIO(contents)).convert("RGB")
        h, w = img.size
        if _rembg_available:
            img_no_bg = rembg_remove(img)
            img_array = np.array(img_no_bg)
        else:
            img_array = np.array(img.convert("RGBA"))
            img_array[:, :, 3] = 255
        if background == "transparent":
            out = img_array
        elif background == "white":
            white = np.ones((h, w, 3), dtype=np.uint8) * 255
            alpha = img_array[:, :, 3:4] if img_array.shape[2] == 4 else np.ones((h, w, 1), dtype=np.uint8) * 255
            out = np.concatenate([white, alpha], axis=-1)
        else:
            out = img_array
        pil_out = Image.fromarray(out, "RGBA")
        buf = io.BytesIO()
        pil_out.save(buf, format="PNG")
        b64 = base64.b64encode(buf.getvalue()).decode()
        return {
            "success": True,
            "image_base64": b64,
            "shape": [h, w],
            "message": "rembg active" if _rembg_available else "rembg not installed - using placeholder",
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": str(e)},
        )
