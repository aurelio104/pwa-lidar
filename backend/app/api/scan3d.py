"""Procesamiento 3D - Point cloud → Mesh (self-hosted)."""

from fastapi import APIRouter, File, UploadFile
from fastapi.responses import JSONResponse
import numpy as np
import json
import io

router = APIRouter()


@router.post("/scan3d/points-to-mesh")
async def points_to_mesh(file: UploadFile = File(...)):
    """
    Convierte nube de puntos (JSON/PLY) en malla 3D.
    Pipeline: points → Open3D Poisson/Ball Pivoting → mesh
    """
    try:
        contents = await file.read()
        try:
            data = json.loads(contents)
            points = np.array(data.get("points", []), dtype=np.float32)
        except json.JSONDecodeError:
            points = np.frombuffer(contents, dtype=np.float32).reshape(-1, 3)

        if len(points) < 4:
            return JSONResponse(
                status_code=400,
                content={"success": False, "error": "Not enough points"},
            )

        # Placeholder: Open3D Poisson/Ball Pivoting
        # import open3d as o3d
        # pcd = o3d.geometry.PointCloud()
        # pcd.points = o3d.utility.Vector3dVector(points)
        # mesh, _ = o3d.geometry.TriangleMesh.create_from_point_cloud_poisson(pcd)

        return {
            "success": True,
            "points_count": len(points),
            "bounds": {
                "min": points.min(axis=0).tolist(),
                "max": points.max(axis=0).tolist(),
            },
            "message": "Mesh reconstruction pending - structure ready",
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": str(e)},
        )


@router.post("/scan3d/segment-points")
async def segment_point_cloud(file: UploadFile = File(...)):
    """
    Segmenta objetos en nube de puntos.
    Pipeline: points → Point-SAM → labels por punto
    """
    try:
        contents = await file.read()
        data = json.loads(contents)
        points = np.array(data.get("points", []), dtype=np.float32)

        if len(points) == 0:
            return JSONResponse(
                status_code=400,
                content={"success": False, "error": "Empty point cloud"},
            )

        # Placeholder: Point-SAM
        labels = np.zeros(len(points), dtype=np.int32)

        return {
            "success": True,
            "points_count": len(points),
            "num_segments": 1,
            "message": "Point-SAM pending - structure ready",
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": str(e)},
        )
