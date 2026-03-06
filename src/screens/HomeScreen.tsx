import { motion } from "framer-motion";
import { ScanLine, Camera, LayoutGrid, Upload, Box } from "lucide-react";
import { WIDGETS } from "../types/widgets";

const iconMap: Record<string, typeof ScanLine> = {
  scan: ScanLine,
  camera: Camera,
  gallery: LayoutGrid,
  upload: Upload,
  ar: Box,
};

interface HomeScreenProps {
  onSelectWidget: (route: string) => void;
}

export default function HomeScreen({ onSelectWidget }: HomeScreenProps) {
  const availableWidgets = WIDGETS.filter((w) => w.available);

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="flex-none px-6 py-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-white/95 drop-shadow-sm">
          LiDAR <span className="bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-transparent">Capture</span>
        </h1>
        <p className="text-sm text-white/50 mt-2">
          Selecciona un modo para comenzar
        </p>
      </header>

      <main className="flex-1 px-5 flex flex-col justify-center">
        <div className="grid grid-cols-2 gap-5 max-w-sm mx-auto w-full">
          {availableWidgets.map((widget, index) => {
            const Icon = iconMap[widget.icon as keyof typeof iconMap] ?? ScanLine;
            return (
              <motion.button
                key={widget.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
                onClick={() => onSelectWidget(widget.route)}
                className="
                  group relative flex flex-col items-center justify-center gap-4
                  p-7 rounded-3xl
                  glass-elevated
                  hover:scale-[1.02] active:scale-[0.98]
                  transition-all duration-300
                  overflow-hidden
                "
              >
                {/* Brillo superior - efecto espejo */}
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-b from-white/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-b from-white/20 to-transparent rounded-t-3xl" />

                <div
                  className="
                    relative w-20 h-20 rounded-2xl
                    flex items-center justify-center
                    icon-glass
                    text-primary
                  "
                >
                  <Icon size={36} strokeWidth={2} className="drop-shadow-lg" />
                </div>
                <div className="text-center">
                  <h2 className="font-semibold text-white/95">{widget.title}</h2>
                  <p className="text-xs text-white/50 mt-1">
                    {widget.description}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </main>

      <footer className="flex-none py-8 px-5 text-center">
        <p className="text-xs text-white/40">
          Más widgets próximamente
        </p>
      </footer>
    </div>
  );
}
