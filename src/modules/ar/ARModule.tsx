import { useRef, useEffect, useState, useCallback } from "react";
import * as THREE from "three";
import { Box, X } from "lucide-react";

interface ARModuleProps {
  onBack: () => void;
}

export default function ARModule({ onBack }: ARModuleProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"idle" | "starting" | "active" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState<boolean | null>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    hitTestSource: XRHitTestSource | null;
    refSpace: XRReferenceSpace | null;
    objects: THREE.Group[];
    placePending: boolean;
  } | null>(null);

  useEffect(() => {
    if (!("xr" in navigator)) {
      setSupported(false);
      return;
    }
    navigator.xr?.isSessionSupported("immersive-ar").then(setSupported);
  }, []);

  const startAR = useCallback(async () => {
    if (!supported || !containerRef.current) return;
    setStatus("starting");
    setError(null);

    const canvas = document.createElement("canvas");
    canvas.style.position = "fixed";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    containerRef.current.innerHTML = "";
    containerRef.current.appendChild(canvas);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.xr.enabled = true;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.01, 20);

    const objects: THREE.Group[] = [];
    const ambient = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffffff, 1);
    dir.position.set(1, 2, 1);
    scene.add(dir);

    sceneRef.current = {
      scene,
      camera,
      renderer,
      hitTestSource: null,
      refSpace: null,
      objects,
      placePending: false,
    };

    try {
      const session = await navigator.xr!.requestSession("immersive-ar", {
        optionalFeatures: ["hit-test"],
      });

      await renderer.xr.setSession(session);
      setStatus("active");

      const refSpace = await session.requestReferenceSpace("viewer");
      const hitTestSource = await session.requestHitTestSource?.({ space: refSpace, entityTypes: ["plane", "point"] });
      if (sceneRef.current) {
        sceneRef.current.hitTestSource = hitTestSource ?? null;
        sceneRef.current.refSpace = refSpace;
      }

      const controller = renderer.xr.getController(0);
      controller.addEventListener("select", () => {
        if (sceneRef.current) sceneRef.current.placePending = true;
      });
      scene.add(controller);

      const tempMatrix = new THREE.Matrix4();

      function onXRFrame(_time: number, frame: XRFrame) {
        const ref = sceneRef.current;
        if (!ref || !hitTestSource) {
          renderer.render(scene, camera);
          return;
        }

        const hitTestResults = frame.getHitTestResults(hitTestSource);
        const refSpace = renderer.xr.getReferenceSpace();
        if (!refSpace) {
          renderer.render(scene, camera);
          return;
        }

        if (ref.placePending && hitTestResults.length > 0) {
          const hit = hitTestResults[0];
          if (!hit) {
            renderer.render(scene, camera);
            return;
          }
          const pose = hit.getPose(refSpace);
          if (pose) {
            const group = new THREE.Group();
            tempMatrix.fromArray(pose.transform.matrix);
            group.applyMatrix4(tempMatrix);
            const geo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
            const mat = new THREE.MeshStandardMaterial({
              color: 0x06b6d4,
              metalness: 0.3,
              roughness: 0.7,
            });
            const mesh = new THREE.Mesh(geo, mat);
            group.add(mesh);
            scene.add(group);
            ref.objects.push(group);
          }
          ref.placePending = false;
        }

        renderer.render(scene, camera);
      }

      renderer.setAnimationLoop(onXRFrame);

      session.addEventListener("end", () => {
        renderer.setAnimationLoop(null);
        setStatus("idle");
        if (containerRef.current) {
          containerRef.current.innerHTML = "";
        }
        sceneRef.current = null;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al iniciar AR");
      setStatus("error");
      if (containerRef.current) containerRef.current.innerHTML = "";
      sceneRef.current = null;
    }
  }, [supported]);

  const endAR = useCallback(() => {
    if (sceneRef.current?.renderer.xr.getSession()) {
      sceneRef.current.renderer.xr.getSession()?.end();
    }
  }, []);

  return (
    <div className="h-full flex flex-col" ref={containerRef}>
      {(status === "idle" || status === "starting" || status === "error") && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6">
          <div className="w-24 h-24 rounded-2xl icon-glass flex items-center justify-center text-primary">
            <Box size={48} strokeWidth={2} />
          </div>
          <div className="text-center">
            <h3 className="text-xl font-semibold text-white">AR — Colocar objetos</h3>
            <p className="text-white/60 mt-2 text-sm">
              Toca una superficie para colocar un cubo. Funciona en iPhone/iPad con AR y Android con ARCore.
            </p>
          </div>
          {supported === false && (
            <p className="text-amber-400 text-sm">AR no disponible en este dispositivo</p>
          )}
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            onClick={startAR}
            disabled={!supported || status === "starting"}
            className="flex items-center gap-2 px-8 py-4 rounded-2xl btn-primary-glass text-white font-semibold disabled:opacity-50"
          >
            {status === "starting" ? (
              <>
                <span className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                Iniciando AR...
              </>
            ) : (
              <>
                <Box size={24} />
                Iniciar AR
              </>
            )}
          </button>
        </div>
      )}

      {status === "active" && (
        <div className="absolute top-4 left-4 right-4 z-10 flex justify-between items-center">
          <span className="px-3 py-1.5 rounded-xl glass text-xs text-white/90">AR activo — Toca para colocar</span>
          <button
            onClick={endAR}
            className="p-2 rounded-xl glass text-white hover:bg-white/10"
            aria-label="Salir de AR"
          >
            <X size={24} />
          </button>
        </div>
      )}

      <div className="flex-none p-4 border-t border-white/10 flex gap-2">
        <button
          onClick={onBack}
          className="flex-1 py-3 rounded-xl glass text-white font-medium"
        >
          Volver
        </button>
      </div>
    </div>
  );
}
