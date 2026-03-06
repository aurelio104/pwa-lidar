import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, X, Camera, ScanLine, LayoutGrid } from "lucide-react";

const SLIDES = [
  {
    icon: Camera,
    title: "Cámara inteligente",
    text: "13 modos: foto, depth, medir, e-commerce, 3D, comparar y más. Todo en una PWA.",
  },
  {
    icon: ScanLine,
    title: "LiDAR y escaneo",
    text: "Escanea objetos en 3D con LiDAR (iPhone Pro) o depth. Exporta a GLB, PLY.",
  },
  {
    icon: LayoutGrid,
    title: "Galería local",
    text: "Fotos, videos y modelos 3D guardados en tu dispositivo. Sin límites.",
  },
];

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const isLast = step === SLIDES.length - 1;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <button
        onClick={onComplete}
        className="absolute top-4 right-4 p-2 rounded-xl glass text-white/70 hover:text-white"
        aria-label="Saltar"
      >
        <X size={24} />
      </button>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center text-center max-w-sm"
        >
          <div className="w-24 h-24 rounded-2xl icon-glass flex items-center justify-center mb-6 text-primary">
            {(() => {
              const slide = SLIDES[step];
              if (!slide) return null;
              const Icon = slide.icon;
              return <Icon size={48} strokeWidth={2} />;
            })()}
          </div>
          <h2 id="onboarding-title" className="text-xl font-bold text-white mb-2">
            {SLIDES[step]?.title ?? ""}
          </h2>
          <p className="text-white/70 text-sm leading-relaxed">
            {SLIDES[step]?.text ?? ""}
          </p>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center gap-4 mt-12">
        <button
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="p-3 rounded-xl glass text-white disabled:opacity-30"
          aria-label="Anterior"
        >
          <ChevronLeft size={24} />
        </button>
        <div className="flex gap-2">
          {SLIDES.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors ${
                i === step ? "bg-primary" : "bg-white/30"
              }`}
            />
          ))}
        </div>
        <button
          onClick={() => (isLast ? onComplete() : setStep((s) => s + 1))}
          className="p-3 rounded-xl btn-primary-glass text-white"
          aria-label={isLast ? "Comenzar" : "Siguiente"}
        >
          <ChevronRight size={24} />
        </button>
      </div>
    </div>
  );
}
