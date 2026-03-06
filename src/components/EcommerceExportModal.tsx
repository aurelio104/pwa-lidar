import { useState } from "react";
import { X, Download, ShoppingBag } from "lucide-react";
import {
  downloadForPlatform,
  getPlatformConfig,
  type EcommercePlatform,
  type EcommerceExportOptions,
} from "@/lib/exportEcommerce";

interface EcommerceExportModalProps {
  imageBlob: Blob;
  onClose: () => void;
}

const PLATFORMS: EcommercePlatform[] = ["jcavalier", "shopify", "woocommerce"];

export default function EcommerceExportModal({
  imageBlob,
  onClose,
}: EcommerceExportModalProps) {
  const [options, setOptions] = useState<EcommerceExportOptions>({
    platform: "shopify",
    title: "",
    sku: "",
    price: "",
    description: "",
  });

  const handleExport = () => {
    downloadForPlatform(imageBlob, {
      ...options,
      title: options.title || "Producto",
    });
    onClose();
  };

  const config = getPlatformConfig(options.platform);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ecommerce-export-title"
    >
      <div className="w-full max-w-md rounded-2xl glass border border-white/10 overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h2
            id="ecommerce-export-title"
            className="font-semibold text-white flex items-center gap-2"
          >
            <ShoppingBag size={20} />
            Exportar para e-commerce
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 text-white/70"
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-sm text-white/70 mb-1">Plataforma</label>
            <select
              value={options.platform}
              onChange={(e) =>
                setOptions((o) => ({ ...o, platform: e.target.value as EcommercePlatform }))
              }
              className="w-full px-4 py-2 rounded-xl glass text-white border border-white/10"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p} className="bg-slate-900">
                  {getPlatformConfig(p).name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-white/70 mb-1">Título</label>
            <input
              type="text"
              value={options.title}
              onChange={(e) => setOptions((o) => ({ ...o, title: e.target.value }))}
              placeholder="Nombre del producto"
              className="w-full px-4 py-2 rounded-xl glass text-white placeholder-white/40 border border-white/10"
            />
          </div>
          <div>
            <label className="block text-sm text-white/70 mb-1">SKU</label>
            <input
              type="text"
              value={options.sku}
              onChange={(e) => setOptions((o) => ({ ...o, sku: e.target.value }))}
              placeholder="Código del producto"
              className="w-full px-4 py-2 rounded-xl glass text-white placeholder-white/40 border border-white/10"
            />
          </div>
          <div>
            <label className="block text-sm text-white/70 mb-1">Precio</label>
            <input
              type="text"
              value={options.price}
              onChange={(e) => setOptions((o) => ({ ...o, price: e.target.value }))}
              placeholder="0.00"
              className="w-full px-4 py-2 rounded-xl glass text-white placeholder-white/40 border border-white/10"
            />
          </div>
          <div>
            <label className="block text-sm text-white/70 mb-1">Descripción</label>
            <textarea
              value={options.description}
              onChange={(e) => setOptions((o) => ({ ...o, description: e.target.value }))}
              placeholder="Descripción del producto"
              rows={3}
              className="w-full px-4 py-2 rounded-xl glass text-white placeholder-white/40 border border-white/10 resize-none"
            />
          </div>
          <p className="text-xs text-white/50">
            Formatos: {config.formats.join(", ")}. Se descargará imagen + metadata JSON.
          </p>
        </div>
        <div className="p-4 border-t border-white/10 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-xl glass text-white/80"
          >
            Cancelar
          </button>
          <button
            onClick={handleExport}
            className="flex-1 py-2 rounded-xl btn-primary-glass text-white font-medium flex items-center justify-center gap-2"
          >
            <Download size={18} />
            Exportar
          </button>
        </div>
      </div>
    </div>
  );
}
