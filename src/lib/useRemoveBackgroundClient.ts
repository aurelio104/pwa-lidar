/**
 * Remove background en el navegador con MediaPipe Selfie Segmentation
 * Sin APIs externas - 100% client-side
 */

import { useRef, useCallback, useState } from "react";
import type { InputImage, Results } from "@mediapipe/selfie_segmentation";

export function useRemoveBackgroundClient() {
  const [loading, setLoading] = useState(false);
  const segmenterRef = useRef<{
    onResults: (fn: (r: Results) => void) => void;
    send: (input: { image: InputImage }) => Promise<void>;
    initialize: () => Promise<void>;
  } | null>(null);

  const initSegmenter = useCallback(async () => {
    if (segmenterRef.current) return segmenterRef.current;
    const { SelfieSegmentation } = await import("@mediapipe/selfie_segmentation");
    const segmenter = new SelfieSegmentation({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/${file}`,
    });
    segmenter.setOptions({ modelSelection: 1 });
    await segmenter.initialize();
    segmenterRef.current = segmenter;
    return segmenter;
  }, []);

  const removeBackground = useCallback(
    async (
      imageSource: HTMLVideoElement | HTMLImageElement | Blob,
      background: "transparent" | "white"
    ): Promise<Blob> => {
      setLoading(true);
      try {
        const segmenter = await initSegmenter();

        const img: InputImage =
          imageSource instanceof Blob
            ? await createImageFromBlob(imageSource)
            : imageSource;

        return new Promise((resolve, reject) => {
          const handler = (results: Results) => {
            const mask = results.segmentationMask;
            if (!mask) {
              reject(new Error("No mask"));
              return;
            }
            const maskEl = mask as HTMLCanvasElement;
            const w = maskEl.width ?? 0;
            const h = maskEl.height ?? 0;
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            if (!ctx) {
              reject(new Error("No canvas context"));
              return;
            }

            ctx.drawImage(img as CanvasImageSource, 0, 0);
            const imageData = ctx.getImageData(0, 0, w, h);
            const maskCanvas = mask as HTMLCanvasElement;
            const maskCtx = maskCanvas.getContext("2d");
            if (!maskCtx) {
              reject(new Error("No mask context"));
              return;
            }
            const maskData = maskCtx.getImageData(0, 0, w, h);

            for (let i = 0; i < maskData.data.length; i += 4) {
              const alpha = maskData.data[i] ?? 255;
              imageData.data[i + 3] = alpha;
              if (background === "white" && alpha < 255) {
                imageData.data[i] = 255;
                imageData.data[i + 1] = 255;
                imageData.data[i + 2] = 255;
              }
            }
            ctx.putImageData(imageData, 0, 0);

            canvas.toBlob(
              (blob) => (blob ? resolve(blob) : reject(new Error("No blob"))),
              "image/png"
            );
          };

          segmenter.onResults(handler);
          segmenter.send({ image: img }).catch(reject);
        });
      } finally {
        setLoading(false);
      }
    },
    [initSegmenter]
  );

  return { removeBackground, loading };
}

async function createImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob);
  const img = new Image();
  return new Promise((resolve, reject) => {
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}
