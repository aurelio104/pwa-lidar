/**
 * Modos revolucionarios de la cámara LiDAR
 * Definición de cada modo con icono, título y descripción
 */

import type { LucideIcon } from "lucide-react";
import {
  Camera,
  Zap,
  ScanLine,
  Ruler,
  ShoppingBag,
  BoxSelect,
  Box,
  GitCompare,
  Layers,
  Boxes,
  FileCheck,
  Palette,
  AlertTriangle,
} from "lucide-react";

export type CameraModeId =
  | "photo"
  | "depth"
  | "segment"
  | "measure"
  | "ecommerce"
  | "extract"
  | "image2_3d"
  | "compare"
  | "xray"
  | "ar"
  | "ticket"
  | "variants"
  | "defects";

export interface CameraModeDef {
  id: CameraModeId;
  icon: LucideIcon;
  title: string;
  shortTitle: string;
  description: string;
  requiresBackend: boolean;
}

export const CAMERA_MODES: CameraModeDef[] = [
  { id: "photo", icon: Camera, title: "Foto", shortTitle: "Foto", description: "Captura estándar", requiresBackend: false },
  { id: "depth", icon: Zap, title: "Depth", shortTitle: "Depth", description: "Mapa de profundidad", requiresBackend: true },
  { id: "segment", icon: ScanLine, title: "Segmentar", shortTitle: "Toca", description: "Toca para segmentar", requiresBackend: true },
  { id: "measure", icon: Ruler, title: "Medir", shortTitle: "Medir", description: "Dimensiones en vivo", requiresBackend: true },
  { id: "ecommerce", icon: ShoppingBag, title: "E-commerce", shortTitle: "Shop", description: "Fondo transparente", requiresBackend: true },
  { id: "extract", icon: BoxSelect, title: "Extraer objetos", shortTitle: "Auto", description: "Detección automática", requiresBackend: true },
  { id: "image2_3d", icon: Box, title: "3D desde foto", shortTitle: "3D", description: "Una foto → mesh", requiresBackend: true },
  { id: "compare", icon: GitCompare, title: "Antes/después", shortTitle: "Compare", description: "Comparar dos fotos", requiresBackend: true },
  { id: "xray", icon: Layers, title: "Vista X-Ray", shortTitle: "X-Ray", description: "Capas de profundidad", requiresBackend: true },
  { id: "ar", icon: Boxes, title: "AR", shortTitle: "AR", description: "Colocar objetos 3D", requiresBackend: false },
  { id: "ticket", icon: FileCheck, title: "Ticket", shortTitle: "Ticket", description: "Documentación", requiresBackend: false },
  { id: "variants", icon: Palette, title: "Variantes", shortTitle: "Var", description: "Generar variaciones", requiresBackend: true },
  { id: "defects", icon: AlertTriangle, title: "Defectos", shortTitle: "QC", description: "Detección de calidad", requiresBackend: true },
];
