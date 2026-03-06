# Koyeb - Backend desplegado

## Estado

Backend desplegado en Koyeb y funcionando.

- **URL:** https://lidar-pwa-backend-aurelio104-64c272a6.koyeb.app
- **Health check:** https://lidar-pwa-backend-aurelio104-64c272a6.koyeb.app/api/v1/health
- **App:** lidar-pwa-backend
- **Service:** lidar-pwa-backend

## CLI configurado

Koyeb CLI instalado en `~/.koyeb/bin/`. Para usarlo en cualquier terminal, añade a tu `~/.zshrc`:

```bash
export PATH="$HOME/.koyeb/bin:$PATH"
```

## Comandos

```bash
# Ver logs del servicio
npm run koyeb:logs

# Estado del servicio
npm run koyeb:status

# Redesplegar (tras push a main)
npm run deploy:koyeb
```

## Configurar frontend

Para que la PWA use este backend, define en Vercel (o en tu `.env` de producción):

```
VITE_BACKEND_URL=https://lidar-pwa-backend-aurelio104-64c272a6.koyeb.app
```

Y desactiva modo local: elimina o comenta `VITE_LOCAL_ONLY=true` en `.env`.

## Dashboard

- [Koyeb Control Panel](https://app.koyeb.com)
