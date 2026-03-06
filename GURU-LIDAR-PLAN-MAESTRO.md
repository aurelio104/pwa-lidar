# Sistema LiDAR Inteligente — Plan Maestro

**Objetivo:** Crear el sistema LiDAR más completo e inteligente del mundo.  
**Principio:** 100% propio, sin APIs de terceros. Completamente fiable.

---

## Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│  PWA (React + Three.js + Tailwind)                          │
│  - Escaneo 3D   - Cámara tiempo real   - Widgets            │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTPS / fetch
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  Backend (FastAPI + Python)                                 │
│  - /api/v1/depth/estimate     Depth Anything V2             │
│  - /api/v1/segment/image      SAM 2                         │
│  - /api/v1/scan3d/points-to-mesh  Open3D Poisson            │
│  - /api/v1/scan3d/segment-points  Point-SAM                 │
└─────────────────────────────────────────────────────────────┘
```

---

## Módulos Backend

| Endpoint | Modelo | Estado |
|----------|--------|--------|
| `POST /depth/estimate` | Depth Anything V2 | Estructura lista |
| `POST /segment/image` | SAM 2 | Estructura lista |
| `POST /scan3d/points-to-mesh` | Open3D | Estructura lista |
| `POST /scan3d/segment-points` | Point-SAM | Estructura lista |

---

## Roadmap de Modelos

### Fase 1 — Infraestructura ✅
- [x] Backend FastAPI
- [x] Endpoints estructura
- [x] Cliente API PWA
- [x] Config VITE_BACKEND_URL

### Fase 2 — Profundidad
- [ ] Integrar Depth Anything V2 Small (ONNX/PyTorch)
- [ ] Pipeline imagen → depth map
- [ ] Endpoint retornando depth como array/base64

### Fase 3 — Segmentación 2D
- [ ] Integrar SAM 2 Small
- [ ] Pipeline imagen + punto → máscara
- [ ] Endpoint retornando máscara

### Fase 4 — Reconstrucción 3D
- [ ] Open3D: point cloud → mesh (Poisson)
- [ ] Export GLB/GLTF
- [ ] Integrar en widget Escaneo 3D

### Fase 5 — Segmentación 3D
- [ ] Point-SAM o SAM2Point
- [ ] Pipeline points → labels
- [ ] Aislamiento automático objeto/fondo

### Fase 6 — Clasificación Propia
- [ ] Dataset productos (etiquetado)
- [ ] Entrenar ResNet/EfficientNet
- [ ] Endpoint /classify/product

### Fase 7 — Cámara Tiempo Real
- [ ] Streaming frames → backend
- [ ] Depth + Segment en pipeline
- [ ] WebSocket o polling optimizado

---

## Comandos

```bash
# Backend
cd backend && pip install -r requirements.txt
cd backend && python run.py

# PWA
npm run dev

# Variable para backend remoto
VITE_BACKEND_URL=http://192.168.1.x:8000 npm run dev
```

---

## Licencias de Modelos

- Depth Anything V2: Apache 2.0
- SAM 2: Apache 2.0 (Meta)
- Point-SAM: Ver repo
- Open3D: MIT
- TripoSR: MIT

Todos permiten uso comercial y self-hosting.
