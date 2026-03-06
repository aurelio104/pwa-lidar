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
};
