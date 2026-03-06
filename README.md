# Sistema LiDAR Inteligente

El sistema LiDAR más completo e inteligente del mundo.  
**100% propio, sin APIs de terceros.** Completamente fiable.

- **PWA** — Captura 3D, Cámara tiempo real, widgets
- **Backend** — FastAPI, inferencia propia (Depth, Segment, Scan3D)
- **Modelos** — Depth Anything V2, SAM 2, Point-SAM, Open3D (self-hosted)

## Stack

- **Node 24** · **TypeScript 5.6** · **React 19**
- **Tailwind 4** · **Vite 6**
- **Three.js** · **React Three Fiber** · **Framer Motion**
- **PWA** (vite-plugin-pwa) · offline · instalable

## Módulos

| Módulo | Descripción |
|--------|-------------|
| **Captura** | Escaneo 3D con LiDAR/WebXR en dispositivos compatibles (iPhone Pro, iPad Pro) |
| **Subir** | Carga de archivos GLB, GLTF, OBJ, PLY para JCavalier y otras plataformas |
| **Galería** | Biblioteca de modelos 3D capturados o importados |
| **Ajustes** | Formato de exportación (GLB/GLTF), optimización para web, polígonos máximos |

## Desarrollo

```bash
# PWA (Node 24+)
npm install --legacy-peer-deps
npm run dev

# Backend (en otra terminal)
cd backend
pip install -r requirements.txt
python run.py
```

## Build

```bash
npm run build
npm run preview
```

## LiDAR

- **iPhone 12 Pro+** y **iPad Pro** tienen LiDAR nativo
- En web se usa **WebXR AR** con `immersive-ar` y `depth-sensing` cuando está disponible
- Fallback a modo cámara en dispositivos sin LiDAR

## E-commerce

Exporta modelos en GLB/GLTF listos para:
- JCavalier
- Shopify (3D product viewer)
- WooCommerce
- Cualquier plataforma compatible con model-viewer

---

**GURU** · [aurelio104](https://github.com/aurelio104)
