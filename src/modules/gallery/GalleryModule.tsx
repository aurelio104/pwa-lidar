import { useState } from "react";
import { motion } from "framer-motion";
import { LayoutGrid, Box, Download, Trash2, Eye } from "lucide-react";

interface GalleryItem {
  id: string;
  name: string;
  thumbnail?: string;
  format: string;
  size: number;
  createdAt: Date;
}

// Datos de ejemplo - en producción vendría de IndexedDB/API
const MOCK_ITEMS: GalleryItem[] = [
  {
    id: "1",
    name: "Vaso escaneado",
    format: "GLB",
    size: 245000,
    createdAt: new Date(),
  },
  {
    id: "2",
    name: "Silla modelo A",
    format: "GLTF",
    size: 512000,
    createdAt: new Date(Date.now() - 86400000),
  },
];

export default function GalleryModule() {
  const [items] = useState<GalleryItem[]>(MOCK_ITEMS);
  const [selected, setSelected] = useState<string | null>(null);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Mis modelos 3D</h2>
        <span className="text-xs text-[var(--color-text-muted)]">
          {items.length} modelos
        </span>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <LayoutGrid
            size={48}
            className="text-[var(--color-text-muted)] mb-4 opacity-50"
          />
          <p className="text-[var(--color-text-muted)]">
            No hay modelos guardados
          </p>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            Captura o sube archivos 3D para verlos aquí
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
                rounded-2xl border overflow-hidden cursor-pointer
                transition-all
                ${
                  selected === item.id
                    ? "border-primary ring-2 ring-primary/30"
                    : "border-[var(--color-border)] hover:border-primary/50"
                }
              `}
            >
              <div className="aspect-square bg-[var(--color-surface-elevated)] flex items-center justify-center">
                <Box size={48} className="text-primary/50" />
              </div>
              <div className="p-3">
                <p className="text-sm font-medium truncate">{item.name}</p>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  {item.format} · {formatSize(item.size)}
                </p>
              </div>
              {selected === item.id && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex border-t border-[var(--color-border)]"
                >
                  <button className="flex-1 flex items-center justify-center gap-1 py-2 text-sm text-primary">
                    <Eye size={16} />
                    Ver
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-1 py-2 text-sm text-[var(--color-text-muted)] hover:text-white">
                    <Download size={16} />
                    Exportar
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-1 py-2 text-sm text-red-400 hover:text-red-300">
                    <Trash2 size={16} />
                    Eliminar
                  </button>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
