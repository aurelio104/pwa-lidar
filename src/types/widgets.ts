export interface Widget {
  id: string;
  title: string;
  description: string;
  icon: string;
  route: string;
  available: boolean;
}

/**
 * Lista de widgets principales. A medida que creemos elementos,
 * se irán incorporando aquí.
 */
export const WIDGETS: Widget[] = [
  {
    id: "scan",
    title: "Escaneo 3D",
    description: "Captura y visualiza objetos en 3D",
    icon: "scan",
    route: "scan",
    available: true,
  },
  {
    id: "camera",
    title: "Cámara",
    description: "Vista en tiempo real con LiDAR",
    icon: "camera",
    route: "camera",
    available: true,
  },
  // Futuros widgets: "Mediciones", "Inventario", etc.
];
