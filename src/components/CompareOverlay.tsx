import { useState, useMemo, useEffect } from "react";
import { X } from "lucide-react";

interface CompareOverlayProps {
  beforeBlob: Blob;
  afterBlob: Blob;
  changePercent: number;
  onClose: () => void;
}

export default function CompareOverlay({
  beforeBlob,
  afterBlob,
  changePercent,
  onClose,
}: CompareOverlayProps) {
  const [slider, setSlider] = useState(50);
  const beforeUrl = useMemo(() => URL.createObjectURL(beforeBlob), [beforeBlob]);
  const afterUrl = useMemo(() => URL.createObjectURL(afterBlob), [afterBlob]);

  useEffect(() => () => {
    URL.revokeObjectURL(beforeUrl);
    URL.revokeObjectURL(afterUrl);
  }, [beforeUrl, afterUrl]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Comparación antes/después"
    >
      <div className="flex items-center justify-between w-full max-w-lg mb-4">
        <span className="text-primary font-semibold">
          Cambio: {changePercent.toFixed(1)}%
        </span>
        <button
          onClick={onClose}
          className="p-2 rounded-xl glass text-white hover:bg-white/10"
          aria-label="Cerrar"
        >
          <X size={24} />
        </button>
      </div>
      <div className="relative w-full max-w-lg aspect-video rounded-2xl overflow-hidden bg-black">
        <img
          src={beforeUrl}
          alt="Antes"
          className="absolute inset-0 w-full h-full object-contain"
        />
        <img
          src={afterUrl}
          alt="Después"
          className="absolute inset-0 w-full h-full object-contain"
          style={{
            clipPath: `inset(0 ${100 - slider}% 0 0)`,
          }}
        />
        <div
          className="absolute top-0 bottom-0 w-1 bg-primary cursor-ew-resize"
          style={{ left: `${slider}%` }}
          onPointerDown={(e) => {
            e.preventDefault();
            const target = e.currentTarget;
            const move = (ev: PointerEvent) => {
              const rect = target.parentElement?.getBoundingClientRect();
              if (!rect) return;
              const pct = ((ev.clientX - rect.left) / rect.width) * 100;
              setSlider(Math.max(0, Math.min(100, pct)));
            };
            const up = () => {
              document.removeEventListener("pointermove", move);
              document.removeEventListener("pointerup", up);
            };
            document.addEventListener("pointermove", move);
            document.addEventListener("pointerup", up);
            target.setPointerCapture?.(e.pointerId);
          }}
          role="slider"
          aria-valuenow={slider}
          aria-valuemin={0}
          aria-valuemax={100}
          tabIndex={0}
        />
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={slider}
        onChange={(e) => setSlider(Number(e.target.value))}
        className="w-full max-w-lg mt-4 accent-primary"
      />
      <p className="text-sm text-white/60 mt-2">
        Desliza para ver antes (izq) / después (der)
      </p>
    </div>
  );
}
