# Despliegue LiDAR Capture PWA

Guía para probar en iMac, desplegar en Vercel + Koyeb y probar en iPhone.

---

## 1. Probar localmente en iMac

```bash
# Clonar / entrar al proyecto
cd lidar-capture-pwa

# Instalar dependencias (usa nvm si lo tienes)
source ~/.nvm/nvm.sh   # o: . ~/.nvm/nvm.sh
npm install

# Modo local (sin backend) - sin errores de health
# Ya tienes .env con VITE_LOCAL_ONLY=true

# Iniciar frontend
npm run dev
```

Abre http://localhost:5173 en Safari o Chrome. La PWA funciona en local con modo cámara/3D básico.

**Para probar con backend local:**
```bash
# Terminal 1: Backend
cd backend && pip install -r requirements.txt && python run.py

# Terminal 2: Frontend (quita VITE_LOCAL_ONLY del .env o ponlo en false)
cd .. && npm run dev
```

---

## 2. Probar en iPhone desde tu iMac

### Opción A: misma red WiFi

1. En iMac: `npm run dev`
2. Obtén tu IP local: `ipconfig getifaddr en0` (o `en1`)
3. En iPhone: Safari → `http://<TU_IP>:5173`
4. Para instalar como PWA: Safari → Compartir → “Añadir a pantalla de inicio”

### Opción B: ngrok (túnel público temporal)

```bash
# Instalar ngrok: brew install ngrok
ngrok http 5173
```

Usa la URL `https://xxxx.ngrok.io` en tu iPhone. Funciona desde cualquier red.

---

## 3. Configurar Git

```bash
cd lidar-capture-pwa

git init
git add .
git commit -m "Initial commit - LiDAR PWA"

# Conectar con GitHub
git remote add origin git@github.com:TU_USUARIO/lidar-capture-pwa.git
git branch -M main
git push -u origin main
```

Necesitas una cuenta en [GitHub](https://github.com) y SSH configurado o HTTPS.

---

## 4. Desplegar frontend en Vercel

### Vercel CLI

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy (desde la raíz del proyecto)
vercel

# Deploy a producción
vercel --prod
```

Vercel detecta Vite automáticamente. El frontend estará en `https://tu-proyecto.vercel.app`.

### Variables de entorno en Vercel

1. Vercel Dashboard → tu proyecto → Settings → Environment Variables
2. Añade:
   - `VITE_BACKEND_URL` = URL de tu backend (p. ej. `https://lidar-api-xxx.koyeb.app`)
   - Si quieres modo local sin backend: `VITE_LOCAL_ONLY` = `true` (o deja sin backend)

---

## 5. Desplegar backend en Koyeb

### Koyeb CLI

```bash
# Instalar Koyeb CLI
curl -fsSL https://cli.koyeb.com/install.sh | sh

# Login
koyeb login

# Deploy del backend
# Opción 1: Desde el directorio backend con Docker
cd backend
docker build -t lidar-backend .
# Sube a Docker Hub o GitHub Container Registry, luego:
# koyeb service create lidar-api --image tu-usuario/lidar-backend:latest
```

### Koyeb desde el dashboard (recomendado)

1. [app.koyeb.com](https://app.koyeb.com) → Create Web Service
2. Conectar el repo de GitHub
3. Build:
   - **Builder**: Dockerfile
   - **Dockerfile path**: `backend/Dockerfile`
4. Puerto: 8000
5. Deploy

Otra opción es usar **Buildpack** si no usas Open3D con dependencias extra; con Open3D, Docker es más fiable.

---

## 6. Probar en iPhone con despliegue

1. Frontend en Vercel: `https://lidar-pwa.vercel.app`
2. Backend en Koyeb: `https://lidar-api-xxx.koyeb.app`
3. En Vercel → Variables: `VITE_BACKEND_URL=https://lidar-api-xxx.koyeb.app`
4. Redesplegar frontend para aplicar variables
5. En iPhone: Safari → `https://lidar-pwa.vercel.app`
6. Compartir → “Añadir a pantalla de inicio” (PWA)

---

## 7. URLs y CORS

El backend ya tiene CORS abierto (`allow_origins=["*"]`). Si usas dominio propio, añade tu dominio en `allow_origins` en `backend/app/main.py`.
