import { motion } from "framer-motion";

interface CaptureGuidesProps {
  isActive: boolean;
  phase: "idle" | "scanning" | "processing";
}

export default function CaptureGuides({ isActive, phase }: CaptureGuidesProps) {
  return (
    <div
      className={`
        absolute inset-0 pointer-events-none flex items-center justify-center
        transition-opacity duration-300
        ${isActive ? "opacity-100" : "opacity-0"}
      `}
    >
      {/* Marco de guía para escaneo - glass */}
      <motion.div
        className="absolute w-[80%] aspect-square max-w-[320px] rounded-3xl border-2 border-white/20 border-dashed shadow-[0_0_40px_-10px_rgba(6,182,212,0.3)]"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{
          scale: 1,
          opacity: isActive ? 1 : 0,
        }}
        transition={{ duration: 0.3 }}
      />
      {/* Esquinas resaltadas */}
      <div className="absolute w-[80%] max-w-[320px] aspect-square">
        {["top-left", "top-right", "bottom-left", "bottom-right"].map(
          (pos) => (
            <div
              key={pos}
              className={`
                absolute w-8 h-8 border-2 border-primary
                ${pos.includes("top") ? "top-0" : "bottom-0"}
                ${pos.includes("left") ? "left-0" : "right-0"}
                ${pos.includes("top") && pos.includes("left") ? "rounded-tl-lg" : ""}
                ${pos.includes("top") && pos.includes("right") ? "rounded-tr-lg" : ""}
                ${pos.includes("bottom") && pos.includes("left") ? "rounded-bl-lg" : ""}
                ${pos.includes("bottom") && pos.includes("right") ? "rounded-br-lg" : ""}
              `}
            />
          )
        )}
      </div>
      {/* Mensaje de fase */}
      <motion.div
        className="absolute bottom-24 left-4 right-4 text-center"
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: isActive ? 1 : 0 }}
      >
        <span className="text-sm text-white/95 font-medium drop-shadow-lg">
          {phase === "scanning" && "Escaneando... Mueve lentamente alrededor"}
          {phase === "processing" && "Procesando modelo 3D..."}
          {phase === "idle" && isActive && "Centra el objeto en el marco"}
        </span>
      </motion.div>
    </div>
  );
}
