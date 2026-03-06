import { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import {
  LayoutGrid,
  Download,
  Trash2,
  Eye,
  Image as ImageIcon,
  Video,
  FileBox,
} from "lucide-react";
import { db, type PhotoItem, type VideoItem, type ModelItem } from "@/lib/db";

type Tab = "photos" | "videos" | "models";

function BlobThumbnail({
  blob,
  type,
  alt,
}: {
  blob: Blob;
  type: "image" | "video";
  alt: string;
}) {
  const url = useMemo(() => URL.createObjectURL(blob), [blob]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  if (type === "image") {
    return <img src={url} alt={alt} className="w-full h-full object-cover" />;
  }
  return (
    <video
      src={url}
      className="w-full h-full object-cover"
      muted
      playsInline
      preload="metadata"
    />
  );
}

export default function GalleryModule() {
  const [tab, setTab] = useState<Tab>("photos");
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [models, setModels] = useState<ModelItem[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [p, v, m] = await Promise.all([
        db.getPhotos(),
        db.getVideos(),
        db.getModels(),
      ]);
      setPhotos(p);
      setVideos(v);
      setModels(m);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleDateString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleExport = useCallback(
    async (item: PhotoItem | VideoItem | ModelItem) => {
      const blob = item.blob;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = item.name;
      a.click();
      URL.revokeObjectURL(url);
    },
    []
  );

  const handleDelete = useCallback(
    async (id: string, type: "photo" | "video" | "model") => {
      if (!confirm("¿Eliminar este elemento?")) return;
      try {
        if (type === "photo") await db.deletePhoto(id);
        else if (type === "video") await db.deleteVideo(id);
        else await db.deleteModel(id);
        setSelected(null);
        setPreviewUrl(null);
        await loadData();
      } catch (err) {
        console.error(err);
      }
    },
    [loadData]
  );

  const handlePreview = useCallback((item: PhotoItem | VideoItem | ModelItem) => {
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(item.blob);
    });
    setSelected(item.id);
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const items =
    tab === "photos"
      ? photos
      : tab === "videos"
        ? videos
        : models;

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-none flex gap-2 p-4 border-b border-white/10">
        <button
          onClick={() => setTab("photos")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium transition-colors ${
            tab === "photos" ? "btn-primary-glass text-white" : "glass text-white/70"
          }`}
        >
          <ImageIcon size={18} aria-hidden />
          Fotos ({photos.length})
        </button>
        <button
          onClick={() => setTab("videos")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium transition-colors ${
            tab === "videos" ? "btn-primary-glass text-white" : "glass text-white/70"
          }`}
        >
          <Video size={18} aria-hidden />
          Videos ({videos.length})
        </button>
        <button
          onClick={() => setTab("models")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium transition-colors ${
            tab === "models" ? "btn-primary-glass text-white" : "glass text-white/70"
          }`}
        >
          <FileBox size={18} aria-hidden />
          Modelos ({models.length})
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div
              className="w-10 h-10 border-2 border-primary/50 border-t-primary rounded-full animate-spin"
              aria-hidden
            />
            <p className="text-white/60 mt-4">Cargando...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <LayoutGrid
              size={48}
              className="text-[var(--color-text-muted)] mb-4 opacity-50"
              aria-hidden
            />
            <p className="text-[var(--color-text-muted)]">
              {tab === "photos" && "No hay fotos guardadas"}
              {tab === "videos" && "No hay videos guardados"}
              {tab === "models" && "No hay modelos 3D"}
            </p>
            <p className="text-sm text-[var(--color-text-muted)] mt-1">
              {tab === "photos" && "Captura fotos desde la cámara"}
              {tab === "videos" && "Graba videos desde la cámara"}
              {tab === "models" && "Escanea o sube archivos 3D"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                onClick={() => setSelected(selected === item.id ? null : item.id)}
                className={`
                  rounded-2xl border overflow-hidden cursor-pointer transition-all
                  ${
                    selected === item.id
                      ? "border-primary ring-2 ring-primary/30"
                      : "border-[var(--color-border)] hover:border-primary/50"
                  }
                `}
              >
                <div className="aspect-square bg-black/40 flex items-center justify-center overflow-hidden relative">
                  {tab === "models" ? (
                    <div className="w-full h-full flex items-center justify-center">
                      <FileBox size={48} className="text-primary/50" />
                    </div>
                  ) : (
                    <BlobThumbnail
                      blob={item.blob}
                      type={tab === "photos" ? "image" : "video"}
                      alt={item.name}
                    />
                  )}
                  <div className="absolute bottom-1 right-1 px-2 py-0.5 rounded glass text-xs text-white/90">
                    {formatSize(item.size)}
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                    {item.format.toUpperCase()} · {formatDate(item.createdAt)}
                  </p>
                </div>
                {selected === item.id && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex border-t border-[var(--color-border)]"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePreview(item);
                      }}
                      className="flex-1 flex items-center justify-center gap-1 py-2 text-sm text-primary"
                    >
                      <Eye size={16} aria-hidden />
                      Ver
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleExport(item);
                      }}
                      className="flex-1 flex items-center justify-center gap-1 py-2 text-sm text-[var(--color-text-muted)] hover:text-white"
                    >
                      <Download size={16} aria-hidden />
                      Exportar
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(
                          item.id,
                          tab === "photos" ? "photo" : tab === "videos" ? "video" : "model"
                        );
                      }}
                      className="flex-1 flex items-center justify-center gap-1 py-2 text-sm text-red-400 hover:text-red-300"
                    >
                      <Trash2 size={16} aria-hidden />
                      Eliminar
                    </button>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {previewUrl && selected && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => {
            setPreviewUrl(null);
            setSelected(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Vista previa"
        >
          <div
            className="max-w-full max-h-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {tab === "models" ? (
              <div className="text-white/70">
                Modelo 3D — Exportar para ver en visor externo
              </div>
            ) : tab === "photos" ? (
              <img
                src={previewUrl}
                alt="Vista previa"
                className="max-w-full max-h-[90vh] object-contain rounded-xl"
              />
            ) : (
              <video
                src={previewUrl}
                controls
                autoPlay
                playsInline
                className="max-w-full max-h-[90vh] rounded-xl"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
