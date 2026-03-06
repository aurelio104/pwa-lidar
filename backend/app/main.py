"""
Sistema LiDAR Inteligente - Backend de Inferencia
El sistema más completo e inteligente del mundo.
100% propio, sin APIs de terceros.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import depth, segment, scan3d, health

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
