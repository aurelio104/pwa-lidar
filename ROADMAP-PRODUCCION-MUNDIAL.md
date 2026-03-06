# Roadmap: LiDAR PWA hacia nivel de competencia mundial

Estado actual vs. objetivo de producción completa.

---

## Estado actual (aproximado)

| Área | Estado | % |
|-----|--------|---|
| Captura 3D (point cloud real) | Parcial – flujo preparado, falta leer depth | 30% |
| Captura foto | No existe | 0% |
| Captura video | No existe | 0% |
| Exportar 3D (PLY, GLB, OBJ, etc.) | No existe | 0% |
| Galería con datos reales | Mock | 20% |
| Backend IA (depth, segment, mesh) | Placeholders | 15% |
| Despliegue | Config básica creada | 70% |
| PWA offline | OK | 80% |

---

## Lo que falta para producción completa

### 1. Guardar fotos y videos

| Funcionalidad | Descripción |
|---------------|-------------|
| Captura foto | Botón en `CameraModule` → `canvas.toBlob()` o `MediaRecorder` para frame |
| Guardar foto | Descarga directa o IndexedDB para persistencia local |
| Grabar video | `MediaRecorder` con stream de cámara |
| Guardar video | Blob → descarga o subida a backend |

### 2. Captura 3D funcional

| Tarea | Descripción |
|-------|-------------|
| Leer depth WebXR | Usar `XRFrame.getDepthInformation()` / `getDepthInMeters()` en sesión AR |
| `addPoints` en tiempo real | Llamar a `addPoints` con puntos de depth mientras se escanea |
| Fallback cámara | Fotogrametría (múltiples fotos + backend) o estimación de profundidad (Depth Anything V2) |

### 3. Ver, editar, guardar y exportar 3D

| Funcionalidad | Formatos |
|---------------|----------|
| Exportar point cloud | PLY, PCD |
| Exportar mesh | GLB, GLTF, OBJ, STL, PLY |
| Visor 3D | Rotación, zoom, toggle wireframe (ya hay base con Three.js) |
| Edición básica | Simplificación, limpieza de ruido, escalado |
| Guardado local | IndexedDB con metadata (nombre, fecha, formato) |
| Subida a backend | Endpoint para almacenar modelos y listarlos |

### 4. Backend IA real

| Endpoint | Modelo sugerido | Estado actual |
|----------|-----------------|---------------|
| `/depth/estimate` | Depth Anything V2, MiDaS o DPT | Placeholder |
| `/segment/image` | SAM 2, Grounded-SAM | Placeholder |
| `/scan3d/points-to-mesh` | Open3D Poisson/Ball Pivoting | Placeholder |
| `/scan3d/segment-points` | Point-SAM, Segment Anything 3D | Placeholder |
| Devuelve mesh binario | GLB/PLY como bytes | No implementado |

### 5. Flujos de producto

| Flujo | Descripción |
|-------|-------------|
| Galería real | Sustituir `MOCK_ITEMS` por IndexedDB/API, Ver/Exportar/Eliminar |
| Integración JCavalier | API real para subir productos 3D |
| Exportar a Sketchfab, etc. | Botones de exportación a plataformas externas |

### 6. Infraestructura

| Tema | Acción |
|------|--------|
| Autenticación | Auth0, Supabase Auth o similar si se requiere multi-usuario |
| Base de datos | PostgreSQL/MongoDB para usuarios, modelos, metadata |
| Almacenamiento | S3/R2 para mesh, fotos, videos |
| CDN | Para assets estáticos y modelos |
| CI/CD | GitHub Actions para build, test y deploy automático |

---

## Comparativa con competidores de nivel mundial

| Producto | Puntos fuertes | Referencia |
|----------|----------------|------------|
| Polycam | Escaneo LiDAR en móvil, texturizado, exportación | [poly.cam](https://poly.cam) |
| Scaniverse | AR + LiDAR, mesh de alta calidad | App Store |
| Trnio | Fotogrametría, texturizado, Sketchfab | [trnio.com](https://trnio.com) |
| RealityCapture | Fotogrametría profesional, texturizado | [capturingreality.com](https://capturingreality.com) |

Para llegar a ese nivel necesitas:

1. Captura 3D real (LiDAR/ depth o fotogrametría).
2. Mesh + texturizado de calidad.
3. Exportación en varios formatos (GLB, OBJ, FBX, etc.).
4. Galería, organización y cloud sync.
5. Integración con marketplaces ( Sketchfab, CGTrader, etc.).
6. UX fluida (AR, guías, feedback visual).
7. Servicios en la nube estables y escalables.

---

## Orden sugerido de implementación

### Fase 1 – Base funcional (2–4 semanas)

1. Captura de foto en `CameraModule`.
2. Exportar point cloud a PLY en el frontend (sin backend).
3. Leer depth en WebXR y popular point cloud real.
4. Galería con IndexedDB (guardar y listar capturas).

### Fase 2 – Backend IA (3–6 semanas)

1. Implementar `/scan3d/points-to-mesh` con Open3D.
2. Implementar `/depth/estimate` con Depth Anything V2.
3. Devolver mesh en GLB/PLY desde el backend.

### Fase 3 – Producción (4–8 semanas)

1. Autenticación y multi-usuario.
2. Subida de modelos a S3/R2.
3. Segmentación con SAM 2.
4. Video y persistencia en cloud.
5. Integraciones (Sketchfab, JCavalier, etc.).

---

## Archivos clave a tocar

| Funcionalidad | Archivos |
|---------------|----------|
| Captura foto/video | `src/modules/camera/`, `CameraModule.tsx` |
| Depth WebXR | `src/modules/capture/hooks/useCapture3D.ts`, `CaptureCanvas.tsx` |
| Exportar PLY/GLB | Nuevo `src/lib/export3d.ts` |
| Galería real | `src/modules/gallery/` |
| Backend mesh | `backend/app/api/scan3d.py` |
| Backend depth | `backend/app/api/depth.py` |

---

## Resumen

Para una PWA de producción completa que compita a nivel mundial hace falta:

1. Captura 3D real (LiDAR o fotogrametría).
2. Guardar y exportar en varios formatos (PLY, GLB, OBJ, etc.).
3. Backend IA funcional (depth, segmentación, mesh).
4. Galería con persistencia y cloud.
5. Despliegue estable (Vercel + Koyeb ya configurado).
6. Autenticación y bases de datos si es multi-usuario.

El proyecto está a ~25% del objetivo. La configuración de despliegue está lista para que puedas probar en iPhone y seguir iterando hacia producción.
