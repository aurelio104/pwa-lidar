import { useState, useCallback } from "react";
import { db } from "@/lib/db";
import { motion } from "framer-motion";
import {
  Upload,
  FileImage,
  Check,
  AlertCircle,
  Loader2,
} from "lucide-react";
import type { EcommercePlatform } from "./types";

const PLATFORMS: EcommercePlatform[] = [
  { id: "jcavalier", name: "JCavalier", icon: "🛒" },
  { id: "shopify", name: "Shopify", icon: "🛍️" },
  { id: "woocommerce", name: "WooCommerce", icon: "📦" },
  { id: "generic", name: "Genérico (GLB/GLTF)", icon: "📄" },
];

interface UploadModuleProps {
  onSaveToGallery?: () => void;
}

export default function UploadModule({ onSaveToGallery }: UploadModuleProps) {
  const [selectedPlatform, setSelectedPlatform] =
    useState<EcommercePlatform["id"]>("jcavalier");
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<"idle" | "uploading" | "done" | "error">(
    "idle"
  );
  const [error, setError] = useState<string | null>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = Array.from(e.dataTransfer.files).filter((f) =>
        /\.(glb|gltf|obj|ply)$/i.test(f.name)
      );
      setFiles((prev) => [...prev, ...dropped]);
    },
    []
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files;
      if (selected) {
        const valid = Array.from(selected).filter((f) =>
          /\.(glb|gltf|obj|ply)$/i.test(f.name)
        );
        setFiles((prev) => [...prev, ...valid]);
      }
    },
    []
  );

  const removeFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleUpload = useCallback(async () => {
    if (files.length === 0) return;
    setStatus("uploading");
    setError(null);
    try {
      if (selectedPlatform === "generic") {
        for (const f of files) {
          const blob = new Blob([await f.arrayBuffer()], { type: f.type });
          const ext = f.name.split(".").pop()?.toLowerCase() ?? "glb";
          const fmt = (["glb", "gltf", "ply"].includes(ext) ? ext : "glb") as "glb" | "gltf" | "ply";
          await db.saveModel({
            name: f.name,
            blob,
            format: fmt,
            size: f.size,
          });
        }
        setStatus("done");
        setFiles([]);
        onSaveToGallery?.();
      } else {
        await new Promise((r) => setTimeout(r, 1500));
        setStatus("done");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al subir");
      setStatus("error");
    }
  }, [files, selectedPlatform, onSaveToGallery]);

  return (
    <div className="h-full overflow-y-auto p-4 space-y-6">
      <section>
        <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
          Plataforma destino
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {PLATFORMS.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedPlatform(p.id)}
              className={`
                flex items-center gap-2 p-3 rounded-xl border transition-all
                ${
                  selectedPlatform === p.id
                    ? "border-primary bg-primary/10"
                    : "border-[var(--color-border)] hover:border-primary/50"
                }
              `}
            >
              <span className="text-xl">{p.icon}</span>
              <span className="text-sm font-medium">{p.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
          Archivos 3D
        </h2>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`
            border-2 border-dashed rounded-2xl p-8 text-center transition-colors
            ${isDragging ? "border-primary bg-primary/10" : "border-[var(--color-border)]"}
          `}
        >
          <input
            type="file"
            accept=".glb,.gltf,.obj,.ply"
            multiple
            onChange={handleFileInput}
            className="hidden"
            id="file-upload"
          />
          <label
            htmlFor="file-upload"
            className="cursor-pointer flex flex-col items-center gap-2"
          >
            <Upload size={40} className="text-[var(--color-text-muted)]" />
            <span className="text-sm font-medium">
              Arrastra archivos o toca para seleccionar
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">
              GLB, GLTF, OBJ, PLY
            </span>
          </label>
        </div>

        {files.length > 0 && (
          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-3 space-y-2"
          >
            {files.map((f, i) => (
              <li
                key={`${f.name}-${i}`}
                className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-surface-elevated)]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FileImage size={18} className="flex-none text-primary" />
                  <span className="text-sm truncate">{f.name}</span>
                </div>
                <button
                  onClick={() => removeFile(i)}
                  className="text-red-400 hover:text-red-300 text-xs"
                >
                  Eliminar
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </section>

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/20 text-red-300 text-sm">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <motion.button
        onClick={handleUpload}
        disabled={files.length === 0 || status === "uploading"}
        className={`
          w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-semibold
          transition-all
          ${
            files.length === 0 || status === "uploading"
              ? "bg-slate-700 text-slate-400 cursor-not-allowed"
              : "bg-primary text-slate-900 hover:bg-primary-dark"
          }
        `}
      >
        {status === "uploading" && <Loader2 className="animate-spin" size={20} />}
        {status === "done" && <Check size={20} />}
        {status === "uploading"
          ? "Subiendo..."
          : status === "done"
            ? "¡Listo!"
            : `Subir a ${PLATFORMS.find((p) => p.id === selectedPlatform)?.name ?? "plataforma"}`}
      </motion.button>
    </div>
  );
}
