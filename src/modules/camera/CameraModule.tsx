import { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Camera, ScanLine, AlertCircle } from "lucide-react";
import { useLiDARStatus } from "../capture/hooks/useLiDARStatus";

export default function CameraModule() {
  const [isActive, setIsActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { status } = useLiDARStatus();

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Tu navegador no soporta acceso a la cámara");
      return;
    }
    setIsActive(true);
    setIsLoading(true);
    setError(null);

    try {
      let mediaStream: MediaStream;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
      } catch {
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      streamRef.current = mediaStream;
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo acceder a la cámara");
      setIsActive(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
    setError(null);
  }, []);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  return (
    <div className="h-full flex flex-col overflow-hidden relative" style={{ minHeight: "100vh" }}>
      {/* Header con estado LiDAR */}
      <div className="flex-none shrink-0 px-4 py-2">
        <div
          className={`
            flex items-center gap-2 px-3 py-2 rounded-xl text-sm glass
            ${status === "supported" ? "text-primary" : ""}
            ${status === "camera-only" ? "text-amber-400" : ""}
            ${status === "unsupported" ? "text-red-400" : ""}
            ${status === "checking" ? "text-white/60" : ""}
          `}
        >
          <ScanLine size={18} />
          <span>
            {status === "supported" &&
              "Modo cámara + LiDAR — Datos de profundidad en tiempo real"}
            {status === "camera-only" &&
              "Modo cámara — LiDAR disponible en iPhone Pro / iPad Pro"}
            {status === "unsupported" && "Cámara no disponible"}
            {status === "checking" && "Comprobando sensores..."}
          </span>
        </div>
      </div>

      {/* Área de vista - min-h asegura que el botón sea visible en móvil */}
      <div className="flex-1 relative min-h-[280px] rounded-2xl overflow-hidden bg-black/60 flex items-center justify-center">
        {!isActive ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center gap-4 p-6 w-full max-w-sm"
          >
            <div className="w-20 h-20 rounded-2xl icon-glass flex items-center justify-center">
              <Camera size={40} className="text-white/70" />
            </div>
            <div className="text-center">
              <h3 className="font-semibold text-white">
                Vista en tiempo real
              </h3>
              <p className="text-sm text-white/50 mt-1">
                Activa la cámara para ver la escena con overlay de profundidad
                LiDAR
              </p>
            </div>
            {error && (
              <p className="text-sm text-red-400 flex items-center gap-2">
                <AlertCircle size={16} />
                {error}
              </p>
            )}
            <button
              onClick={startCamera}
              disabled={status === "unsupported" || isLoading || !navigator.mediaDevices?.getUserMedia}
              className="
                flex items-center gap-2 px-6 py-3 rounded-2xl
                btn-primary-glass text-white font-semibold
                hover:scale-[1.02] active:scale-[0.98] transition-all
                disabled:opacity-50 disabled:cursor-not-allowed
              "
            >
              {isLoading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                  Conectando...
                </>
              ) : (
                <>
                  <Camera size={20} />
                  Activar cámara
                </>
              )}
            </button>
          </motion.div>
        ) : (
          <div className="absolute inset-0 w-full h-full">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 w-full h-full object-cover"
            />
            {/* Overlay para datos LiDAR (próxima implementación) */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-4 left-4 right-4 flex justify-between items-start gap-2">
                <span className="px-3 py-1.5 rounded-xl glass text-xs text-white/90">
                  En vivo
                </span>
                {status === "supported" && (
                  <span className="px-3 py-1.5 rounded-xl btn-primary-glass text-xs text-white font-medium">
                    LiDAR activo
                  </span>
                )}
              </div>
              {/* Aquí irá el mapa de profundidad / overlay cuando WebXR Depth esté conectado */}
            </div>
          </div>
        )}
      </div>

      {/* Botón fijo abajo - siempre visible */}
      <div
        className="fixed bottom-0 left-0 right-0 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-[#0a0a0f]/95 backdrop-blur-lg border-t border-white/10 z-50"
      >
        {isActive ? (
          <button
            onClick={stopCamera}
            className="w-full py-4 rounded-2xl bg-red-500/90 text-white font-semibold border-2 border-red-400/50 active:scale-[0.98]"
          >
            Detener cámara
          </button>
        ) : (
          <button
            onClick={startCamera}
            disabled={status === "unsupported" || isLoading || !navigator.mediaDevices?.getUserMedia}
            className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 bg-cyan-500 text-white font-semibold border-2 border-cyan-400/50 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <span className="w-6 h-6 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                Conectando...
              </>
            ) : (
              <>
                <Camera size={24} />
                Activar cámara
              </>
            )}
          </button>
        )}
      </div>
      {/* Espacio para el botón fijo */}
      <div className="h-24 shrink-0" aria-hidden />
    </div>
  );
}
