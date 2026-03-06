import { useState, useCallback, useRef } from "react";

export interface Point3D {
  x: number;
  y: number;
  z: number;
  r?: number;
  g?: number;
  b?: number;
}

export interface Capture3DResult {
  pointCloud: Point3D[];
  mesh?: ArrayBuffer;
  format: "ply" | "glb" | "gltf";
}

export function useCapture3D() {
  const [isCapturing, setIsCapturing] = useState(false);
  const [pointCloud, setPointCloud] = useState<Point3D[]>([]);
  const [error, setError] = useState<string | null>(null);
  const xrSessionRef = useRef<XRSession | null>(null);
  const glRef = useRef<WebGLRenderingContext | WebGL2RenderingContext | null>(
    null
  );

  const clearError = useCallback(() => setError(null), []);

  const startCapture = useCallback(
    async (_mode: "lidar" | "depth" | "camera") => {
      setError(null);
      try {
        // Intentar WebXR AR con depth
        if ("xr" in navigator && navigator.xr) {
          const supported = await navigator.xr.isSessionSupported?.(
            "immersive-ar"
          );
          if (supported) {
            const gl = document.createElement("canvas").getContext("webgl2", {
              xrCompatible: true,
            });
            if (gl) {
              glRef.current = gl;
              const session = await navigator.xr.requestSession("immersive-ar", {
                optionalFeatures: ["depth-sensing"],
              });
              xrSessionRef.current = session;
              setIsCapturing(true);
              return;
            }
          }
        }

        // Fallback: modo cámara (fotogrametría posterior)
        setIsCapturing(true);
        setError(null);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Error al iniciar captura";
        setError(message);
        throw err;
      }
    },
    []
  );

  const stopCapture = useCallback(async () => {
    const session = xrSessionRef.current;
    if (session) {
      await session.end();
      xrSessionRef.current = null;
    }
    glRef.current = null;
    setIsCapturing(false);
  }, []);

  const addPoints = useCallback((points: Point3D[]) => {
    setPointCloud((prev) => [...prev, ...points]);
  }, []);

  return {
    startCapture,
    stopCapture,
    isCapturing,
    pointCloud,
    addPoints,
    error,
    clearError,
  };
}
