import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ScanLine,
  Camera,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useCapture3D } from "./hooks/useCapture3D";
import { api } from "@/lib/api";
import { config } from "@/lib/config";
import { useLiDARStatus } from "./hooks/useLiDARStatus";
import CaptureCanvas from "./components/CaptureCanvas";
import CaptureGuides from "./components/CaptureGuides";

type CaptureMode = "lidar" | "camera" | "depth";

export default function CaptureModule() {
  const [phase, setPhase] = useState<"idle" | "scanning" | "processing">("idle");
  const { hasLiDAR, hasDepth, status } = useLiDARStatus();
  const {
    startCapture,
    stopCapture,
    isCapturing,
    pointCloud,
    error,
    clearError,
  } = useCapture3D();

  const effectiveMode: CaptureMode = hasLiDAR
    ? "lidar"
    : hasDepth
      ? "depth"
      : "camera";

  const handleStart = useCallback(async () => {
    setPhase("scanning");
    clearError();
    try {
      await startCapture(effectiveMode);
    } catch {
      setPhase("idle");
    }
  }, [effectiveMode, startCapture, clearError]);

  const [backendConnected, setBackendConnected] = useState<boolean | null>(
    config.localOnly ? false : null
  );

  useEffect(() => {
    if (config.localOnly) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 3000);
    fetch(`${config.apiBase}/health`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then(() => setBackendConnected(true))
      .catch(() => setBackendConnected(false))
      .finally(() => clearTimeout(t));
  }, []);

  const handleStop = useCallback(async () => {
    setPhase("processing");
    await stopCapture();
    if (pointCloud.length > 0 && backendConnected) {
      try {
        const res = await api.pointsToMesh(pointCloud);
        if (res.success) console.log("Mesh procesada:", res);
      } catch {
        console.warn("Backend no disponible para procesar mesh");
      }
    }
    setPhase("idle");
  }, [stopCapture, pointCloud, backendConnected]);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Estado LiDAR + Backend */}
      <div className="flex-none px-4 py-2 space-y-2">
        {backendConnected !== null && (
          <div
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs glass ${
              backendConnected ? "text-emerald-400" : "text-amber-400"
            }`}
          >
            {backendConnected ? "Sistema IA conectado" : "Sistema IA local (sin backend)"}
          </div>
        )}
        <div
          className={`
            flex items-center gap-2 px-3 py-2 rounded-xl text-sm glass
            ${status === "supported" ? "text-primary" : ""}
            ${status === "camera-only" ? "text-amber-400" : ""}
            ${status === "unsupported" ? "text-red-400" : ""}
            ${status === "checking" ? "text-white/60" : ""}
          `}
        >
          {status === "checking" && <Loader2 className="animate-spin" size={18} />}
          {status === "supported" && <ScanLine size={18} />}
          {status === "camera-only" && <Camera size={18} />}
          {status === "unsupported" && <AlertCircle size={18} />}
          <span>
            {status === "supported" && "LiDAR/Depth detectado - Máxima precisión"}
            {status === "camera-only" && "Modo cámara - Usa iPhone Pro para LiDAR"}
            {status === "unsupported" && "Cámara no disponible"}
            {status === "checking" && "Comprobando sensores..."}
          </span>
        </div>
      </div>

      {/* Área de captura */}
      <div className="flex-1 relative min-h-0 rounded-2xl overflow-hidden glass">
        <CaptureCanvas
          pointCloud={pointCloud}
          isCapturing={isCapturing}
        />
        <CaptureGuides isActive={isCapturing} phase={phase} />
      </div>

      {/* Errores */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-none mx-4 mb-2 p-3 rounded-xl glass border border-red-500/30 text-red-300 text-sm flex items-center gap-2"
        >
          <AlertCircle size={18} />
          {error}
        </motion.div>
      )}

      {/* Controles */}
      <div className="flex-none p-4 space-y-4">
        <div className="flex justify-center gap-3">
          <button
            onClick={isCapturing ? handleStop : handleStart}
            disabled={status === "unsupported" || phase === "processing"}
            className={`
              flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-semibold
              transition-all duration-300
              disabled:opacity-50
              ${isCapturing
                ? "bg-red-500/90 hover:bg-red-500 text-white border border-red-400/30 shadow-[0_0_30px_-5px_rgba(239,68,68,0.4)]"
                : "btn-primary-glass text-white hover:scale-[1.02] active:scale-[0.98]"
              }
            `}
          >
            {isCapturing ? (
              <>
                <div className="w-4 h-4 rounded-full bg-white animate-pulse" />
                Finalizar escaneo
              </>
            ) : (
              <>
                <ScanLine size={24} />
                {phase === "processing" ? "Procesando..." : "Iniciar escaneo"}
              </>
            )}
          </button>
        </div>

        <p className="text-center text-xs text-white/50">
          Mueve el dispositivo alrededor del objeto. Mantén distancia constante.
        </p>
      </div>
    </div>
  );
}
