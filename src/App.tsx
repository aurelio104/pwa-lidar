import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Onboarding from "./components/Onboarding";
import HomeScreen from "./screens/HomeScreen";
import CaptureModule from "./modules/capture/CaptureModule";
import CameraModule from "./modules/camera/CameraModule";
import GalleryModule from "./modules/gallery/GalleryModule";
import UploadModule from "./modules/upload/UploadModule";
import ARModule from "./modules/ar/ARModule";

type View = "home" | "scan" | "camera" | "gallery" | "upload" | "ar";

const ONBOARDING_KEY = "lidar-onboarding-seen";

export default function App() {
  const [view, setView] = useState<View>("home");
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    try {
      setShowOnboarding(!localStorage.getItem(ONBOARDING_KEY));
    } catch {
      setShowOnboarding(true);
    }
  }, []);

  const completeOnboarding = () => {
    try {
      localStorage.setItem(ONBOARDING_KEY, "1");
    } catch {}
    setShowOnboarding(false);
  };

  const handleSelectWidget = (route: string) => {
    if (route === "scan") setView("scan");
    if (route === "camera") setView("camera");
    if (route === "gallery") setView("gallery");
    if (route === "upload") setView("upload");
    if (route === "ar") setView("ar");
  };

  const handleBack = () => setView("home");

  return (
    <div className="min-h-dvh gradient-mesh flex flex-col">
      {showOnboarding && <Onboarding onComplete={completeOnboarding} />}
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
            {view === "gallery" && "Galería"}
            {view === "upload" && "Subir 3D"}
            {view === "ar" && "AR"}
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
              <CameraModule
                onNavigateToGallery={() => setView("gallery")}
                onNavigateToAR={() => setView("ar")}
              />
            </motion.div>
          )}
          {view === "upload" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="h-full overflow-auto"
            >
              <UploadModule onSaveToGallery={() => setView("gallery")} />
            </motion.div>
          )}
          {view === "ar" && (
            <motion.div
              key="ar"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="h-full"
            >
              <ARModule onBack={handleBack} />
            </motion.div>
          )}
          {view === "gallery" && (
            <motion.div
              key="gallery"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="h-full"
            >
              <GalleryModule />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
