/**
 * Cliente API - Sistema LiDAR Inteligente
 * 100% comunicación con nuestro backend
 */

import { config } from "./config";

export interface HealthResponse {
  status: string;
  timestamp: string;
  system: string;
  version: string;
  capabilities: {
    depth: boolean;
    segment: boolean;
    scan3d: boolean;
  };
}

export interface DepthResponse {
  success: boolean;
  shape: [number, number];
  depth_min: number;
  depth_max: number;
  message?: string;
}

export interface SegmentResponse {
  success: boolean;
  shape: [number, number];
  prompt: { x: number; y: number };
  message?: string;
}

export interface Scan3DMeshResponse {
  success: boolean;
  points_count: number;
  bounds: { min: number[]; max: number[] };
  message?: string;
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
  r?: number;
  g?: number;
  b?: number;
}

export const api = {
  async health(): Promise<HealthResponse> {
    const res = await fetch(`${config.apiBase}/health`);
    if (!res.ok) throw new Error("Backend no disponible");
    return res.json();
  },

  async estimateDepth(imageBlob: Blob): Promise<DepthResponse> {
    const form = new FormData();
    form.append("file", imageBlob, "frame.jpg");
    const res = await fetch(`${config.apiBase}/depth/estimate`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("Error en estimación de profundidad");
    return res.json();
  },

  async segmentImage(
    imageBlob: Blob,
    point: { x: number; y: number }
  ): Promise<SegmentResponse> {
    const form = new FormData();
    form.append("file", imageBlob, "frame.jpg");
    form.append("x", String(point.x));
    form.append("y", String(point.y));
    const res = await fetch(`${config.apiBase}/segment/image`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("Error en segmentación");
    return res.json();
  },

  async pointsToMesh(points: Point3D[]): Promise<Scan3DMeshResponse> {
    const body = JSON.stringify({
      points: points.map((p) => [p.x, p.y, p.z]),
    });
    const blob = new Blob([body], { type: "application/json" });
    const form = new FormData();
    form.append("file", blob, "points.json");
    const res = await fetch(`${config.apiBase}/scan3d/points-to-mesh`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("Error en reconstrucción 3D");
    return res.json();
  },

  async segmentPointCloud(points: Point3D[]): Promise<{
    success: boolean;
    points_count: number;
    num_segments: number;
  }> {
    const body = JSON.stringify({
      points: points.map((p) => [p.x, p.y, p.z]),
    });
    const blob = new Blob([body], { type: "application/json" });
    const form = new FormData();
    form.append("file", blob, "points.json");
    const res = await fetch(`${config.apiBase}/scan3d/segment-points`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("Error en segmentación 3D");
    return res.json();
  },

  async removeBackground(
    imageBlob: Blob,
    background: "transparent" | "white" | "gradient" = "transparent"
  ): Promise<{ success: boolean; image_base64: string; shape: [number, number] }> {
    const form = new FormData();
    form.append("file", imageBlob, "image.jpg");
    form.append("background", background);
    const res = await fetch(`${config.apiBase}/remove-background`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("Error al eliminar fondo");
    return res.json();
  },

  async imageTo3D(imageBlob: Blob): Promise<{
    success: boolean;
    mesh_base64?: string;
    shape: [number, number];
  }> {
    const form = new FormData();
    form.append("file", imageBlob, "image.jpg");
    const res = await fetch(`${config.apiBase}/image-to-3d`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("Error al generar 3D");
    return res.json();
  },

  async segmentAuto(imageBlob: Blob): Promise<{
    success: boolean;
    objects: { id: number; bbox: number[]; confidence: number }[];
    shape: [number, number];
  }> {
    const form = new FormData();
    form.append("file", imageBlob, "image.jpg");
    const res = await fetch(`${config.apiBase}/segment/auto`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("Error en detección automática");
    return res.json();
  },

  async measureDimensions(
    imageBlob: Blob,
    bbox: { x1: number; y1: number; x2: number; y2: number },
    referenceCm: number = 10
  ): Promise<{
    success: boolean;
    dimensions_cm: { width: number; height: number; depth: number };
  }> {
    const form = new FormData();
    form.append("file", imageBlob, "image.jpg");
    form.append("x1", String(bbox.x1));
    form.append("y1", String(bbox.y1));
    form.append("x2", String(bbox.x2));
    form.append("y2", String(bbox.y2));
    form.append("reference_cm", String(referenceCm));
    const res = await fetch(`${config.apiBase}/measure/dimensions`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("Error en medición");
    return res.json();
  },

  async compareImages(before: Blob, after: Blob): Promise<{
    success: boolean;
    change_percent: number;
    shape: [number, number];
  }> {
    const form = new FormData();
    form.append("before", before, "before.jpg");
    form.append("after", after, "after.jpg");
    const res = await fetch(`${config.apiBase}/compare`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("Error en comparación");
    return res.json();
  },

  async generateVariants(
    imageBlob: Blob,
    style: "color" | "background" | "both" = "color",
    numVariants: number = 3
  ): Promise<{
    success: boolean;
    variants: { id: number; image_base64: string }[];
  }> {
    const form = new FormData();
    form.append("file", imageBlob, "image.jpg");
    form.append("style", style);
    form.append("num_variants", String(numVariants));
    const res = await fetch(`${config.apiBase}/variants/generate`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("Error al generar variantes");
    return res.json();
  },

  async detectDefects(imageBlob: Blob): Promise<{
    success: boolean;
    quality_score: number;
    defects: { type: string; confidence: number; bbox?: number[] }[];
  }> {
    const form = new FormData();
    form.append("file", imageBlob, "image.jpg");
    const res = await fetch(`${config.apiBase}/detect-defects`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("Error en detección");
    return res.json();
  },
};
