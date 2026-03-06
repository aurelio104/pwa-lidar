"""
Sistema LiDAR Inteligente - Backend de Inferencia
El sistema más completo e inteligente del mundo.
100% propio, sin APIs de terceros.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import depth, segment, scan3d, health, remove_bg, image2_3d, segment_auto, measure, compare, variants, defects

app = FastAPI(
    title="LiDAR Intelligent System",
    description="Backend de inferencia para captura 3D y visión con IA",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api/v1", tags=["health"])
app.include_router(depth.router, prefix="/api/v1", tags=["depth"])
app.include_router(segment.router, prefix="/api/v1", tags=["segment"])
app.include_router(scan3d.router, prefix="/api/v1", tags=["scan3d"])
app.include_router(remove_bg.router, prefix="/api/v1", tags=["remove-bg"])
app.include_router(image2_3d.router, prefix="/api/v1", tags=["image2-3d"])
app.include_router(segment_auto.router, prefix="/api/v1", tags=["segment-auto"])
app.include_router(measure.router, prefix="/api/v1", tags=["measure"])
app.include_router(compare.router, prefix="/api/v1", tags=["compare"])
app.include_router(variants.router, prefix="/api/v1", tags=["variants"])
app.include_router(defects.router, prefix="/api/v1", tags=["defects"])
