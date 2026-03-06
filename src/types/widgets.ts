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
  {
    id: "gallery",
    title: "Galería",
    description: "Fotos, videos y modelos",
    icon: "gallery",
    route: "gallery",
    available: true,
  },
  {
    id: "upload",
    title: "Subir 3D",
    description: "GLB, GLTF, OBJ, PLY",
    icon: "upload",
    route: "upload",
    available: true,
  },
  {
    id: "ar",
    title: "AR",
    description: "Colocar objetos 3D",
    icon: "ar",
    route: "ar",
    available: true,
  },
];
