"""Health check y estado del sistema."""

from fastapi import APIRouter
from datetime import datetime

router = APIRouter()


@router.get("/health")
async def health():
    """Estado del servidor y capacidades disponibles."""
    return {
        "status": "ok",
        "timestamp": datetime.utcnow().isoformat(),
        "system": "LiDAR Intelligent System",
        "version": "1.0.0",
        "capabilities": {
            "depth": True,
            "segment": True,
            "scan3d": True,
            "models_loaded": False,
        },
    }


@router.get("/ready")
async def ready():
    """Para checks de despliegue."""
    return {"ready": True}
