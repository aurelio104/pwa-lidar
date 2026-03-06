import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import HomeScreen from "./screens/HomeScreen";
import CaptureModule from "./modules/capture/CaptureModule";
import CameraModule from "./modules/camera/CameraModule";

type View = "home" | "scan" | "camera";

export default function App() {
  const [view, setView] = useState<View>("home");

  const handleSelectWidget = (route: string) => {
    if (route === "scan") setView("scan");
    if (route === "camera") setView("camera");
  };

  const handleBack = () => setView("home");

  return (
    <div className="min-h-dvh gradient-mesh flex flex-col">
      {view !== "home" && (
        <header className="flex-none px-4 py-3 flex items-center gap-3 glass border-b border-white/5">
          <button
            onClick={handleBack}
            className="flex items-center justify-center w-11 h-11 rounded-2xl btn-glass text-white/90 hover:text-white transition-all"
          >
            <ArrowLeft size={22} strokeWidth={2} />
          </button>
          <h1 className="text-lg font-semibold tracking-tight text-white/95">
            {view === "scan" && "Escaneo 3D"}
            {view === "camera" && "Cámara"}
          </h1>
        </header>
      )}

      <main className="flex-1 overflow-hidden min-h-[200px]">
        <AnimatePresence mode="wait">
          {view === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="h-full"
            >
              <HomeScreen onSelectWidget={handleSelectWidget} />
            </motion.div>
          )}
          {view === "scan" && (
            <motion.div
              key="scan"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="h-full"
            >
              <CaptureModule />
            </motion.div>
          )}
          {view === "camera" && (
            <motion.div
              key="camera"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="h-full"
            >
              <CameraModule />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
