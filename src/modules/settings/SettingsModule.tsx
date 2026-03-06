import { useState } from "react";
import {
  Settings,
  Smartphone,
  Info,
  ExternalLink,
} from "lucide-react";

export default function SettingsModule() {
  const [exportFormat, setExportFormat] = useState<"glb" | "gltf">("glb");
  const [optimizeForWeb, setOptimizeForWeb] = useState(true);
  const [maxPolyCount, setMaxPolyCount] = useState(50000);

  return (
    <div className="h-full overflow-y-auto p-4 space-y-6">
      <section>
        <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3 flex items-center gap-2">
          <Settings size={16} />
          Exportación
        </h2>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">
              Formato para e-commerce
            </label>
            <select
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value as "glb" | "gltf")}
              className="w-full px-4 py-3 rounded-xl bg-[var(--color-surface-elevated)] border border-[var(--color-border)] text-white"
            >
              <option value="glb">GLB (recomendado)</option>
              <option value="gltf">GLTF + binario</option>
            </select>
          </div>
          <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--color-surface-elevated)] cursor-pointer">
            <span className="text-sm">Optimizar para web</span>
            <input
              type="checkbox"
              checked={optimizeForWeb}
              onChange={(e) => setOptimizeForWeb(e.target.checked)}
              className="rounded border-[var(--color-border)] text-primary focus:ring-primary"
            />
          </label>
          <div>
            <label className="block text-sm font-medium mb-1">
              Polígonos máximos: {maxPolyCount.toLocaleString()}
            </label>
            <input
              type="range"
              min={10000}
              max={200000}
              step={10000}
              value={maxPolyCount}
              onChange={(e) => setMaxPolyCount(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3 flex items-center gap-2">
          <Smartphone size={16} />
          Compatibilidad
        </h2>
        <div className="p-3 rounded-xl bg-primary/10 text-primary text-sm">
          <p>
            Para aprovechar LiDAR al máximo, usa iPhone 12 Pro o posterior, o
            iPad Pro. En otros dispositivos se usará modo cámara/fotogrametría.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3 flex items-center gap-2">
          <Info size={16} />
          Sobre la app
        </h2>
        <div className="p-4 rounded-xl bg-[var(--color-surface-elevated)] space-y-2 text-sm">
          <p>
            <strong>LiDAR Capture 3D</strong> — PWA para captura de objetos 3D
            con LiDAR y subida a plataformas e-commerce como JCavalier.
          </p>
          <a
            href="https://github.com/aurelio104"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-primary hover:underline"
          >
            GURU · aurelio104 <ExternalLink size={14} />
          </a>
        </div>
      </section>
    </div>
  );
}
