import { useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { Point3D } from "../hooks/useCapture3D";

interface CaptureCanvasProps {
  pointCloud: Point3D[];
  isCapturing: boolean;
  onFrameCapture?: (data: { depth?: Float32Array; rgb?: ImageData }) => void;
}

function PointCloudMesh({ points }: { points: Point3D[] }) {
  const geometry = useMemo(() => {
    if (points.length === 0) return null;
    const positions = new Float32Array(points.length * 3);
    const colors = new Float32Array(points.length * 3);
    points.forEach((p, i) => {
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
      colors[i * 3] = (p.r ?? 180) / 255;
      colors[i * 3 + 1] = (p.g ?? 180) / 255;
      colors[i * 3 + 2] = (p.b ?? 180) / 255;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [points]);

  if (!geometry || points.length === 0) return null;

  return (
    <primitive object={new THREE.Points(geometry, new THREE.PointsMaterial({
      size: 0.008,
      vertexColors: true,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.85
    }))} />
  );
}

function CameraView({ isCapturing }: { isCapturing: boolean }) {
  useFrame(() => {
    if (!isCapturing) return;
    // Aquí se podría leer depth/rgb si WebXR lo expone
  });

  return null;
}

export default function CaptureCanvas({
  pointCloud,
  isCapturing,
}: CaptureCanvasProps) {
  return (
    <div className="absolute inset-0 canvas-3d rounded-2xl overflow-hidden bg-slate-900/80">
      <Canvas
        camera={{ position: [0, 0, 2], fov: 60 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        dpr={[1, 2]}
      >
        <primitive object={new THREE.AmbientLight(0xffffff, 0.5)} />
        <primitive object={new THREE.DirectionalLight(0xffffff, 1)} position={[5, 5, 5]} />
        {pointCloud.length > 0 && <PointCloudMesh points={pointCloud} />}
        {pointCloud.length === 0 && !isCapturing && (
          <primitive
            object={new THREE.Mesh(
              new THREE.BoxGeometry(0.3, 0.3, 0.3),
              new THREE.MeshStandardMaterial({ color: "#334155", wireframe: true })
            )}
          />
        )}
        <OrbitControls enableZoom enablePan />
        <CameraView isCapturing={isCapturing} />
      </Canvas>
    </div>
  );
}
