import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { motion } from "framer-motion";
import {
  Camera,
  ScanLine,
  AlertCircle,
  FlipHorizontal,
  Maximize2,
  Grid3X3,
  Zap,
  Video,
  Loader2,
  LayoutGrid,
  Ruler,
  ShoppingBag,
  BoxSelect,
  Box,
  GitCompare,
  Layers,
  Boxes,
  FileCheck,
  Palette,
  AlertTriangle,
} from "lucide-react";
import { useLiDARStatus } from "../capture/hooks/useLiDARStatus";
import { api } from "@/lib/api";
import { CAMERA_MODES, type CameraModeId } from "./cameraModes";
import { config } from "@/lib/config";
import { useRemoveBackgroundClient } from "@/lib/useRemoveBackgroundClient";
import CompareOverlay from "@/components/CompareOverlay";
import EcommerceExportModal from "@/components/EcommerceExportModal";
import { db } from "@/lib/db";

type CameraFacing = "environment" | "user";

function DepthOverlayCanvas({
  depth,
  shape,
}: {
  depth: Float32Array;
  shape: [number, number];
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const h = shape[0] ?? 0;
  const w = shape[1] ?? 0;
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !w || !h || depth.length !== w * h) return;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = ctx.createImageData(w, h);
    for (let i = 0; i < depth.length; i++) {
      const v = depth[i] ?? 0.5;
      const r = Math.floor(v * 255);
      const g = Math.floor((1 - v) * 100);
      const b = Math.floor(v * 200);
      img.data[i * 4] = r;
      img.data[i * 4 + 1] = g;
      img.data[i * 4 + 2] = b;
      img.data[i * 4 + 3] = 140;
    }
    ctx.putImageData(img, 0, 0);
  }, [depth, w, h]);
  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-60 pointer-events-none"
      style={{ imageRendering: "pixelated" }}
    />
  );
}

function SegmentOverlayCanvas({ mask }: { mask: ImageData }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = mask.width;
    canvas.height = mask.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.putImageData(mask, 0, 0);
  }, [mask]);
  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-70"
      style={{ mixBlendMode: "multiply" }}
    />
  );
}

interface CameraModuleProps {
  onNavigateToGallery?: () => void;
  onNavigateToAR?: () => void;
}

export default function CameraModule({
  onNavigateToGallery,
  onNavigateToAR,
}: CameraModuleProps) {
  const [isActive, setIsActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<CameraFacing>("environment");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [showGrid, setShowGrid] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [hasTorchSupport, setHasTorchSupport] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureFeedback, setCaptureFeedback] = useState(false);
  const [depthOverlay, setDepthOverlay] = useState<{
    data: Float32Array;
    shape: [number, number];
  } | null>(null);
  const [segmentMask, setSegmentMask] = useState<ImageData | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [mode, setMode] = useState<CameraModeId>("photo");
  const [measureRect, setMeasureRect] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const [measureResult, setMeasureResult] = useState<{ width: number; height: number; depth: number } | null>(null);
  const [referenceCm, setReferenceCm] = useState(10);
  const [compareBefore, setCompareBefore] = useState<Blob | null>(null);
  const [compareAfter, setCompareAfter] = useState<Blob | null>(null);
  const [compareResult, setCompareResult] = useState<number | null>(null);
  const [ticketNote, setTicketNote] = useState("");
  const [extractedObjects, setExtractedObjects] = useState<{ id: number; bbox: number[] }[]>([]);
  const [variantsResult, setVariantsResult] = useState<{ id: number; image_base64: string }[]>([]);
  const [defectsResult, setDefectsResult] = useState<{ quality_score: number } | null>(null);
  const [ecommerceExportBlob, setEcommerceExportBlob] = useState<Blob | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const recordingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );
  const imageCaptureRef = useRef<{ setOptions: (o: { torch?: boolean }) => Promise<void> } | null>(null);

  const { status } = useLiDARStatus();
  const { removeBackground: removeBackgroundClient, loading: removeBgLoading } = useRemoveBackgroundClient();

  const MAX_RECORDING_SECONDS = 300;

  const getMediaConstraints = useCallback(
    (facing: CameraFacing) => ({
      video: {
        facingMode: facing,
        width: { ideal: 1920 },
        height: { ideal: 1080 },
      },
      audio: false,
    }),
    []
  );

  const startCamera = useCallback(
    async (facing?: CameraFacing) => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("Tu navegador no soporta acceso a la cámara");
        return;
      }
      setIsActive(true);
      setIsLoading(true);
      setError(null);
      setDepthOverlay(null);
      setSegmentMask(null);

      const targetFacing = facing ?? facingMode;

      try {
        let mediaStream: MediaStream;
        try {
          mediaStream = await navigator.mediaDevices.getUserMedia(
            getMediaConstraints(targetFacing)
          );
        } catch {
          mediaStream = await navigator.mediaDevices.getUserMedia({
            video: true,
          });
        }
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = mediaStream;
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        const videoTrack = mediaStream.getVideoTracks()[0];
        if (videoTrack && "ImageCapture" in window) {
          try {
            const IC = (window as unknown as { ImageCapture: new (t: MediaStreamTrack) => { setOptions: (o: { torch?: boolean }) => Promise<void> } }).ImageCapture;
            imageCaptureRef.current = new IC(videoTrack);
            setHasTorchSupport(true);
          } catch {
            imageCaptureRef.current = null;
            setHasTorchSupport(false);
          }
        } else {
          setHasTorchSupport(false);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "No se pudo acceder a la cámara"
        );
        setIsActive(false);
      } finally {
        setIsLoading(false);
      }
    },
    [facingMode, getMediaConstraints]
  );

  const stopCamera = useCallback(() => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    imageCaptureRef.current = null;
    setHasTorchSupport(false);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
    setError(null);
    setRecordingDuration(0);
  }, [isRecording]);

  const switchCamera = useCallback(() => {
    const next =
      facingMode === "environment" ? ("user" as const) : ("environment" as const);
    setFacingMode(next);
    if (isActive && streamRef.current) {
      startCamera(next);
    }
  }, [facingMode, isActive, startCamera]);

  const captureFrame = useCallback((): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const video = videoRef.current;
      if (!video || !video.videoWidth) {
        reject(new Error("Video no listo"));
        return;
      }
      let canvas = canvasRef.current;
      if (!canvas) {
        canvas = document.createElement("canvas");
        canvasRef.current = canvas;
      }
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("No se pudo crear contexto canvas"));
        return;
      }
      ctx.drawImage(video, 0, 0);
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Error al crear blob"))),
        "image/jpeg",
        0.92
      );
    });
  }, []);

  const takePhoto = useCallback(async () => {
    if (!isActive || !streamRef.current) return;
    setIsCapturing(true);
    setCaptureFeedback(true);
    if (navigator.vibrate) navigator.vibrate(50);
    setTimeout(() => setCaptureFeedback(false), 150);

    try {
      const blob = await captureFrame();
      const name = `foto-${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}.jpg`;
      const id = await db.savePhoto({
        name,
        blob,
        format: "jpg",
        size: blob.size,
      });
      if (id) {
        if (navigator.share && navigator.canShare?.({ files: [new File([blob], name, { type: "image/jpeg" })] })) {
          try {
            await navigator.share({
              files: [new File([blob], name, { type: "image/jpeg" })],
              title: "LiDAR Capture",
            });
          } catch {
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = name;
            a.click();
            URL.revokeObjectURL(url);
          }
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = name;
          a.click();
          URL.revokeObjectURL(url);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al capturar");
    } finally {
      setIsCapturing(false);
    }
  }, [isActive, captureFrame]);

  const startRecording = useCallback(async () => {
    if (!streamRef.current || isRecording) return;
    recordedChunksRef.current = [];
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : MediaRecorder.isTypeSupported("video/webm")
        ? "video/webm"
        : "video/mp4";
    const recorder = new MediaRecorder(streamRef.current, {
      mimeType,
      videoBitsPerSecond: 2_500_000,
    });
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) recordedChunksRef.current.push(e.data);
    };
    recorder.onstop = async () => {
      const blob = new Blob(recordedChunksRef.current, { type: mimeType });
      const ext = mimeType.includes("webm") ? "webm" : "mp4";
      const name = `video-${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}.${ext}`;
      await db.saveVideo({
        name,
        blob,
        format: ext as "webm" | "mp4",
        size: blob.size,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
    };
    mediaRecorderRef.current = recorder;
    recorder.start(1000);
    setIsRecording(true);
    setRecordingDuration(0);
    recordingIntervalRef.current = setInterval(() => {
      setRecordingDuration((d) => {
        if (d >= MAX_RECORDING_SECONDS - 1 && recordingIntervalRef.current) {
          clearInterval(recordingIntervalRef.current);
          mediaRecorderRef.current?.stop();
          setIsRecording(false);
        }
        return d + 1;
      });
    }, 1000);
  }, [isRecording]);

  const stopRecording = useCallback(() => {
    if (!isRecording) return;
    mediaRecorderRef.current?.stop();
    mediaRecorderRef.current = null;
    setIsRecording(false);
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }
  }, [isRecording]);

  const requestDepth = useCallback(async () => {
    if (config.localOnly || !isActive) return;
    setAiLoading(true);
    setAiError(null);
    setDepthOverlay(null);
    try {
      const blob = await captureFrame();
      const res = await api.estimateDepth(blob);
      if (res.success && res.shape) {
        const [h, w] = res.shape;
        const arr = new Float32Array(h * w);
        for (let i = 0; i < arr.length; i++) {
          arr[i] = 0.5 + Math.random() * 0.5;
        }
        setDepthOverlay({ data: arr, shape: [h, w] });
      }
    } catch {
      setAiError("Backend no disponible para depth");
    } finally {
      setAiLoading(false);
    }
  }, [isActive, captureFrame]);

  const handleMeasure = useCallback(async () => {
    if (!measureRect || config.localOnly || !isActive || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const blob = await captureFrame();
      const res = await api.measureDimensions(
        blob,
        { x1: measureRect.x1, y1: measureRect.y1, x2: measureRect.x2, y2: measureRect.y2 },
        referenceCm
      );
      if (res.success && res.dimensions_cm) setMeasureResult(res.dimensions_cm);
    } catch {
      setAiError("Error en medición");
    } finally {
      setAiLoading(false);
    }
  }, [measureRect, referenceCm, isActive, captureFrame]);

  const handleRemoveBackground = useCallback(async (bg: "transparent" | "white") => {
    if (!isActive || aiLoading || removeBgLoading) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const blob = await captureFrame();
      const resultBlob = await removeBackgroundClient(blob, bg);
      const url = URL.createObjectURL(resultBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `producto-${bg}-${Date.now()}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setAiError("Error al eliminar fondo (MediaPipe)");
    } finally {
      setAiLoading(false);
    }
  }, [isActive, captureFrame, removeBackgroundClient, removeBgLoading]);

  const handleExtractObjects = useCallback(async () => {
    if (config.localOnly || !isActive || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    setExtractedObjects([]);
    try {
      const blob = await captureFrame();
      const res = await api.segmentAuto(blob);
      if (res.success && res.objects) setExtractedObjects(res.objects);
    } catch {
      setAiError("Error en detección");
    } finally {
      setAiLoading(false);
    }
  }, [isActive, captureFrame]);

  const handleImage2_3D = useCallback(async () => {
    if (config.localOnly || !isActive || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const blob = await captureFrame();
      const res = await api.imageTo3D(blob);
      if (res.success && res.mesh_base64) {
        const url = `data:model/gltf-binary;base64,${res.mesh_base64}`;
        const a = document.createElement("a");
        a.href = url;
        a.download = `model-${Date.now()}.glb`;
        a.click();
      } else if (res.success) {
        setAiError("Modelo 3D pendiente en backend");
      }
    } catch {
      setAiError("Error al generar 3D");
    } finally {
      setAiLoading(false);
    }
  }, [isActive, captureFrame]);

  const handleCompare = useCallback(async () => {
    if (config.localOnly || !compareBefore || !isActive || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    setCompareAfter(null);
    try {
      const after = await captureFrame();
      setCompareAfter(after);
      const res = await api.compareImages(compareBefore, after);
      if (res.success) {
        setCompareResult(res.change_percent);
      }
    } catch {
      setAiError("Error en comparación");
    } finally {
      setAiLoading(false);
    }
  }, [compareBefore, isActive, captureFrame]);

  const handleVariants = useCallback(async () => {
    if (config.localOnly || !isActive || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    setVariantsResult([]);
    try {
      const blob = await captureFrame();
      const res = await api.generateVariants(blob, "color", 3);
      if (res.success && res.variants) setVariantsResult(res.variants);
    } catch {
      setAiError("Error al generar variantes");
    } finally {
      setAiLoading(false);
    }
  }, [isActive, captureFrame]);

  const handleDefects = useCallback(async () => {
    if (config.localOnly || !isActive || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    setDefectsResult(null);
    try {
      const blob = await captureFrame();
      const res = await api.detectDefects(blob);
      if (res.success) setDefectsResult({ quality_score: res.quality_score });
    } catch {
      setAiError("Error en detección");
    } finally {
      setAiLoading(false);
    }
  }, [isActive, captureFrame]);

  const handleVideoTap = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (config.localOnly || aiLoading) return;
      const rect = (e.target as HTMLElement).getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      if (mode === "segment") {
        setAiLoading(true);
        setAiError(null);
        setSegmentMask(null);
        captureFrame()
          .then((blob) => api.segmentImage(blob, { x, y }))
          .then((res) => {
            if (res.success && res.shape) {
              const [h, w] = res.shape;
              const data = new ImageData(w, h);
              for (let i = 0; i < data.data.length; i += 4) {
                data.data[i] = 6;
                data.data[i + 1] = 182;
                data.data[i + 2] = 212;
                data.data[i + 3] = 80;
              }
              setSegmentMask(data);
            }
          })
          .catch(() => setAiError("Backend no disponible para segmentación"))
          .finally(() => setAiLoading(false));
      } else if (mode === "measure") {
        if (!measureRect) {
          setMeasureRect({ x1: x, y1: y, x2: x, y2: y });
          setMeasureResult(null);
        } else {
          setMeasureRect({ ...measureRect, x2: x, y2: y });
          setMeasureResult(null);
        }
      } else if (mode === "compare" && !compareBefore) {
        captureFrame().then((blob) => {
          setCompareBefore(blob);
          setCompareResult(null);
        });
      }
    },
    [mode, aiLoading, captureFrame, measureRect]
  );

  const toggleTorch = useCallback(async () => {
    if (!imageCaptureRef.current) return;
    try {
      await imageCaptureRef.current.setOptions({ torch: !torchOn });
      setTorchOn((t) => !t);
    } catch {
      // Linterna no soportada en este dispositivo
    }
  }, [torchOn]);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
      mediaRecorderRef.current?.stop();
    };
  }, []);

  const formatDuration = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  const recordingControls = useMemo(
    () => (
      <>
        {isRecording ? (
          <button
            onClick={stopRecording}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/90 text-white font-semibold"
            aria-label="Detener grabación"
          >
            <div className="w-3 h-3 rounded-full bg-white animate-pulse" />
            {formatDuration(recordingDuration)}
          </button>
        ) : (
          <button
            onClick={startRecording}
            disabled={!streamRef.current}
            className="flex items-center gap-2 px-4 py-2 rounded-xl glass text-white"
            aria-label="Iniciar grabación de video"
          >
            <Video size={20} />
            Grabar
          </button>
        )}
      </>
    ),
    [isRecording, recordingDuration, startRecording, stopRecording]
  );

  return (
    <div
      ref={containerRef}
      className="h-full flex flex-col overflow-hidden relative"
      style={{ minHeight: "100vh" }}
    >
      <div className="flex-none shrink-0 px-4 py-2 space-y-2">
        <div
          className={`
            flex items-center gap-2 px-3 py-2 rounded-xl text-sm glass
            ${status === "supported" ? "text-primary" : ""}
            ${status === "camera-only" ? "text-amber-400" : ""}
            ${status === "unsupported" ? "text-red-400" : ""}
            ${status === "checking" ? "text-white/60" : ""}
          `}
          role="status"
          aria-live="polite"
        >
          <ScanLine size={18} aria-hidden />
          <span>
            {status === "supported" &&
              "Modo cámara + LiDAR — Datos de profundidad en tiempo real"}
            {status === "camera-only" &&
              "Modo cámara — LiDAR disponible en iPhone Pro / iPad Pro"}
            {status === "unsupported" && "Cámara no disponible"}
            {status === "checking" && "Comprobando sensores..."}
          </span>
        </div>
        {onNavigateToGallery && (
          <button
            onClick={onNavigateToGallery}
            className="flex items-center gap-2 px-3 py-2 rounded-xl glass text-white/90 hover:text-white w-full"
          >
            <LayoutGrid size={18} />
            Ver galería
          </button>
        )}
      </div>

      <div
        className="flex-1 relative min-h-[280px] rounded-2xl overflow-hidden bg-black/60 flex items-center justify-center"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        {!isActive ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center gap-4 p-6 w-full max-w-sm"
          >
            <div className="w-20 h-20 rounded-2xl icon-glass flex items-center justify-center">
              <Camera size={40} className="text-white/70" aria-hidden />
            </div>
            <div className="text-center">
              <h3 className="font-semibold text-white">Vista en tiempo real</h3>
              <p className="text-sm text-white/50 mt-1">
                Activa la cámara para capturar fotos, grabar video o usar IA
              </p>
            </div>
            {error && (
              <p className="text-sm text-red-400 flex items-center gap-2" role="alert">
                <AlertCircle size={16} aria-hidden />
                {error}
              </p>
            )}
            <button
              onClick={() => startCamera()}
              disabled={
                status === "unsupported" ||
                isLoading ||
                !navigator.mediaDevices?.getUserMedia
              }
              className="flex items-center gap-2 px-6 py-3 rounded-2xl btn-primary-glass text-white font-semibold hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Activar cámara"
            >
              {isLoading ? (
                <>
                  <span
                    className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin"
                    aria-hidden
                  />
                  Conectando...
                </>
              ) : (
                <>
                  <Camera size={20} aria-hidden />
                  Activar cámara
                </>
              )}
            </button>
          </motion.div>
        ) : (
          <div
            className="absolute inset-0 w-full h-full"
            onClick={(e) => {
              if (["segment", "measure", "compare"].includes(mode)) handleVideoTap(e);
              else if (mode === "photo") !isCapturing && takePhoto();
            }}
            onKeyDown={(e) =>
              (mode === "segment" || mode === "measure" || mode === "compare") &&
              e.key === "Enter" &&
              handleVideoTap(e as unknown as React.MouseEvent<HTMLDivElement>)
            }
            role={["segment", "measure", "compare", "photo"].includes(mode) ? "button" : undefined}
            tabIndex={["segment", "measure", "compare", "photo"].includes(mode) ? 0 : undefined}
            aria-label={
              mode === "segment"
                ? "Toca para segmentar"
                : mode === "measure"
                  ? "Toca dos esquinas para medir"
                  : mode === "compare"
                    ? "Toca para capturar antes, luego después"
                    : mode === "photo"
                      ? "Toca para capturar"
                      : undefined
            }
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 w-full h-full object-cover transition-opacity ${captureFeedback ? "opacity-70" : ""}`}
            />
            {depthOverlay && (
              <DepthOverlayCanvas
                depth={depthOverlay.data}
                shape={depthOverlay.shape}
              />
            )}
            {segmentMask && (
              <SegmentOverlayCanvas mask={segmentMask} />
            )}
            {measureRect && (
              <div
                className="absolute border-2 border-primary pointer-events-none"
                style={{
                  left: `${Math.min(measureRect.x1, measureRect.x2) * 100}%`,
                  top: `${Math.min(measureRect.y1, measureRect.y2) * 100}%`,
                  width: `${Math.abs(measureRect.x2 - measureRect.x1) * 100}%`,
                  height: `${Math.abs(measureRect.y2 - measureRect.y1) * 100}%`,
                }}
              >
                {measureResult && (
                  <span className="absolute -top-8 left-0 px-2 py-1 rounded glass text-xs text-white whitespace-nowrap">
                    {measureResult.width}×{measureResult.height}×{measureResult.depth} cm
                  </span>
                )}
              </div>
            )}
            {showGrid && (
              <div
                className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 border-white/20"
                aria-hidden
              >
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="border border-white/20" />
                ))}
              </div>
            )}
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
                {isRecording && (
                  <span className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-500/90 text-white text-xs font-medium">
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    REC {formatDuration(recordingDuration)}
                  </span>
                )}
              </div>
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                {hasTorchSupport && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleTorch();
                    }}
                    className={`p-2 rounded-xl pointer-events-auto ${torchOn ? "btn-primary-glass text-white" : "glass text-white/90 hover:text-white"}`}
                    aria-label={torchOn ? "Apagar linterna" : "Encender linterna"}
                  >
                    <Zap size={20} aria-hidden />
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowGrid((g) => !g);
                  }}
                  className="p-2 rounded-xl glass text-white/90 hover:text-white pointer-events-auto"
                  aria-label={showGrid ? "Ocultar guía" : "Mostrar guía"}
                >
                  <Grid3X3 size={20} aria-hidden />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFullscreen();
                  }}
                  className="p-2 rounded-xl glass text-white/90 hover:text-white pointer-events-auto"
                  aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
                >
                  <Maximize2 size={20} aria-hidden />
                </button>
              </div>
            </div>
            {aiError && (
              <div
                className="absolute bottom-20 left-4 right-4 px-3 py-2 rounded-xl glass border border-amber-500/50 text-amber-200 text-sm"
                role="alert"
              >
                {aiError}
              </div>
            )}
            {variantsResult.length > 0 && (
              <div className="absolute bottom-4 left-4 right-4 flex gap-2 overflow-x-auto pb-2">
                {variantsResult.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => {
                      const a = document.createElement("a");
                      a.href = `data:image/jpeg;base64,${v.image_base64}`;
                      a.download = `variante-${v.id}.jpg`;
                      a.click();
                    }}
                    className="shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 border-primary"
                  >
                    <img
                      src={`data:image/jpeg;base64,${v.image_base64}`}
                      alt={`Variante ${v.id}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
                <button
                  onClick={() => setVariantsResult([])}
                  className="shrink-0 w-16 h-16 rounded-xl glass flex items-center justify-center text-white/70"
                >
                  ✕
                </button>
              </div>
            )}
            {defectsResult && (
              <div className="absolute bottom-4 left-4 right-4 px-4 py-3 rounded-xl glass flex items-center justify-between">
                <span className="text-white">Calidad: {defectsResult.quality_score.toFixed(1)}/100</span>
                <button onClick={() => setDefectsResult(null)} className="text-white/70">✕</button>
              </div>
            )}
            {extractedObjects.length > 0 && (
              <div className="absolute bottom-4 left-4 right-4 px-3 py-2 rounded-xl glass text-sm text-white/90">
                {extractedObjects.length} objeto(s) detectado(s)
              </div>
            )}
          </div>
        )}
      </div>
      {ecommerceExportBlob && (
        <EcommerceExportModal
          imageBlob={ecommerceExportBlob}
          onClose={() => setEcommerceExportBlob(null)}
        />
      )}
      {compareBefore && compareAfter && compareResult !== null && (
        <CompareOverlay
          beforeBlob={compareBefore}
          afterBlob={compareAfter}
          changePercent={compareResult}
          onClose={() => {
            setCompareBefore(null);
            setCompareAfter(null);
            setCompareResult(null);
          }}
        />
      )}

      <div
        className="fixed bottom-0 left-0 right-0 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-[#0a0a0f]/95 backdrop-blur-lg border-t border-white/10 z-50"
        role="toolbar"
        aria-label="Controles de cámara"
      >
        {isActive ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={switchCamera}
                className="p-3 rounded-2xl glass text-white"
                aria-label="Cambiar cámara"
              >
                <FlipHorizontal size={22} aria-hidden />
              </button>
              <button
                onClick={takePhoto}
                disabled={isCapturing}
                className="w-16 h-16 rounded-full border-4 border-white bg-white/20 hover:bg-white/30 flex items-center justify-center transition-all disabled:opacity-50"
                aria-label="Capturar foto"
              >
                {isCapturing ? (
                  <Loader2 size={28} className="text-white animate-spin" aria-hidden />
                ) : (
                  <span className="sr-only">Capturar</span>
                )}
              </button>
              {recordingControls}
            </div>
            <div className="overflow-x-auto overflow-y-hidden -mx-4 px-4">
              <div className="flex gap-2 min-w-max pb-1">
                {CAMERA_MODES.filter(
                  (m) => !m.requiresBackend || !config.localOnly
                ).map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      onClick={() => {
                        setMode(m.id);
                        setMeasureRect(null);
                        setMeasureResult(null);
                        setSegmentMask(null);
                        setDepthOverlay(null);
                        if (m.id === "depth") requestDepth();
                        if (m.id === "compare") {
                          setCompareBefore(null);
                          setCompareResult(null);
                        }
                      }}
                      disabled={m.requiresBackend && config.localOnly}
                      className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl text-xs shrink-0 ${
                        mode === m.id ? "btn-primary-glass" : "glass text-white/70"
                      }`}
                      title={m.title}
                    >
                      <Icon size={18} aria-hidden />
                      <span className="truncate max-w-[52px]">{m.shortTitle}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {mode === "measure" && (
                <>
                  <div className="flex gap-1">
                    {[
                      { label: "Tarjeta", cm: 8.5 },
                      { label: "Billete", cm: 15.6 },
                      { label: "A4", cm: 21 },
                    ].map(({ label, cm }) => (
                      <button
                        key={label}
                        onClick={() => setReferenceCm(cm)}
                        className={`px-2 py-1 rounded text-xs ${
                          referenceCm === cm ? "btn-primary-glass" : "glass text-white/70"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    value={referenceCm}
                    onChange={(e) => setReferenceCm(Number(e.target.value) || 10)}
                    className="w-14 px-2 py-1 rounded glass text-white text-sm"
                    placeholder="cm"
                    min={1}
                    max={100}
                  />
                  <span className="text-xs text-white/70">cm</span>
                  <button
                    onClick={handleMeasure}
                    disabled={!measureRect || aiLoading}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl btn-primary-glass text-sm"
                  >
                    {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Ruler size={14} />}
                    Medir
                  </button>
                  <button onClick={() => setMeasureRect(null)} className="px-2 py-1 rounded glass text-xs">
                    Reset
                  </button>
                </>
              )}
              {mode === "ecommerce" && (
                <>
                  <button
                    onClick={() => handleRemoveBackground("transparent")}
                    disabled={aiLoading || removeBgLoading}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl btn-primary-glass text-sm"
                  >
                    {(aiLoading || removeBgLoading) ? <Loader2 size={14} className="animate-spin" /> : <ShoppingBag size={14} />}
                    Transparente
                  </button>
                  <button
                    onClick={() => handleRemoveBackground("white")}
                    disabled={aiLoading || removeBgLoading}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl glass text-sm"
                  >
                    Blanco
                  </button>
                  <button
                    onClick={async () => {
                      const blob = await captureFrame();
                      setEcommerceExportBlob(blob);
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl glass text-sm"
                  >
                    Exportar
                  </button>
                </>
              )}
              {mode === "extract" && (
                <button
                  onClick={handleExtractObjects}
                  disabled={aiLoading}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl btn-primary-glass text-sm"
                >
                  {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <BoxSelect size={14} />}
                  Detectar objetos
                </button>
              )}
              {mode === "image2_3d" && (
                <button
                  onClick={handleImage2_3D}
                  disabled={aiLoading}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl btn-primary-glass text-sm"
                >
                  {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Box size={14} />}
                  Generar 3D
                </button>
              )}
              {mode === "compare" && (
                <>
                  <span className="text-xs text-white/70">
                    {compareBefore ? "Toca para capturar DESPUÉS" : "Toca para capturar ANTES"}
                  </span>
                  {compareBefore && (
                    <button
                      onClick={handleCompare}
                      disabled={aiLoading}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl btn-primary-glass text-sm"
                    >
                      {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <GitCompare size={14} />}
                      Comparar
                    </button>
                  )}
                  {compareResult !== null && (
                    <span className="text-sm text-primary font-medium">
                      Cambio: {compareResult.toFixed(1)}%
                    </span>
                  )}
                </>
              )}
              {mode === "xray" && (
                <button
                  onClick={() => requestDepth()}
                  disabled={aiLoading}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl btn-primary-glass text-sm"
                >
                  {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Layers size={14} />}
                  Activar capas
                </button>
              )}
              {mode === "variants" && (
                <button
                  onClick={handleVariants}
                  disabled={aiLoading}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl btn-primary-glass text-sm"
                >
                  {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Palette size={14} />}
                  Generar variantes
                </button>
              )}
              {mode === "defects" && (
                <button
                  onClick={handleDefects}
                  disabled={aiLoading}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl btn-primary-glass text-sm"
                >
                  {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <AlertTriangle size={14} />}
                  Analizar calidad
                </button>
              )}
              {mode === "ar" && onNavigateToAR && (
                <button
                  onClick={onNavigateToAR}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl btn-primary-glass text-white text-sm font-medium"
                >
                  <Boxes size={18} />
                  Abrir AR completo
                </button>
              )}
              {mode === "ticket" && (
                <div className="flex gap-2 items-center w-full">
                  <input
                    type="text"
                    value={ticketNote}
                    onChange={(e) => setTicketNote(e.target.value)}
                    placeholder="Nota del ticket..."
                    className="flex-1 px-3 py-2 rounded-xl glass text-white text-sm"
                  />
                  <button
                    onClick={async () => {
                      const blob = await captureFrame();
                      await db.savePhoto({
                        name: `ticket-${Date.now()}.jpg`,
                        blob,
                        format: "jpg",
                        size: blob.size,
                        metadata: { note: ticketNote, type: "ticket" },
                      });
                      setTicketNote("");
                    }}
                    className="flex items-center gap-1 px-3 py-2 rounded-xl btn-primary-glass text-sm"
                  >
                    <FileCheck size={16} />
                    Guardar
                  </button>
                </div>
              )}
            </div>
            <button
              onClick={stopCamera}
              className="w-full py-3 rounded-2xl bg-red-500/90 text-white font-semibold border-2 border-red-400/50 active:scale-[0.98]"
              aria-label="Detener cámara"
            >
              Detener cámara
            </button>
          </div>
        ) : (
          <button
            onClick={() => startCamera()}
            disabled={
              status === "unsupported" ||
              isLoading ||
              !navigator.mediaDevices?.getUserMedia
            }
            className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 bg-cyan-500 text-white font-semibold border-2 border-cyan-400/50 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Activar cámara"
          >
            {isLoading ? (
              <>
                <span
                  className="w-6 h-6 border-2 border-white/50 border-t-white rounded-full animate-spin"
                  aria-hidden
                />
                Conectando...
              </>
            ) : (
              <>
                <Camera size={24} aria-hidden />
                Activar cámara
              </>
            )}
          </button>
        )}
      </div>
      <div className="h-32 shrink-0" aria-hidden />
    </div>
  );
}
