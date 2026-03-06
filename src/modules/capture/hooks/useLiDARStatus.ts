import { useState, useEffect } from "react";

export type LiDARStatus =
  | "checking"
  | "supported"
  | "camera-only"
  | "unsupported";

/**
 * Detecta si el dispositivo tiene LiDAR o sensores de profundidad
 * Compatible con iPhone 12 Pro+, iPad Pro, y WebXR Depth Sensing
 */
export function useLiDARStatus() {
  const [status, setStatus] = useState<LiDARStatus>("checking");
  const [hasLiDAR, setHasLiDAR] = useState(false);
  const [hasDepth, setHasDepth] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          if (!cancelled) setStatus("unsupported");
          return;
        }
        // 1. Verificar soporte WebXR con depth
        const xrSupported = "xr" in navigator;
        if (xrSupported && navigator.xr) {
          const sessionSupported = await navigator.xr.isSessionSupported?.(
            "immersive-ar"
          );
          if (sessionSupported) {
            // WebXR AR disponible - comprobar depth en sesión real
            setHasDepth(true);
            setHasLiDAR(true); // En iPhone Pro, immersive-ar usa LiDAR
            if (!cancelled) setStatus("supported");
            return;
          }
        }

        // 2. Detectar iPhone/iPad con LiDAR por user agent
        const ua = navigator.userAgent;
        const isIPhone = /iPhone/.test(ua);
        const isIPad = /iPad/.test(ua) || (isIPhone && "ontouchend" in document);
        const isProDevice =
          /iPhone1[2-9]/.test(ua) ||
          /iPhone2[0-9]/.test(ua) ||
          /iPad.*Pro/.test(ua);

        if ((isIPhone || isIPad) && isProDevice) {
          setHasLiDAR(true);
          setHasDepth(true);
          if (!cancelled) setStatus("supported");
          return;
        }

        // 3. Verificar getSupportedConstraints para depth
        const mediaDevices = navigator.mediaDevices;
        if (mediaDevices?.getSupportedConstraints) {
          const constraints = mediaDevices.getSupportedConstraints();
          if ("facingMode" in constraints) {
            setHasDepth(false);
            if (!cancelled) setStatus("camera-only");
            return;
          }
        }

        if (!cancelled) setStatus("camera-only");
      } catch {
        if (!cancelled) setStatus("camera-only");
      }
    }

    check();
    return () => {
      cancelled = true;
    };
  }, []);

  return { hasLiDAR, hasDepth, status };
}
