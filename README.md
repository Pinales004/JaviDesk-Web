# JaviDesk — Web

Frontend Angular de JaviDesk, acceso remoto pensado para desarrolladores: pantalla de baja latencia, terminal integrada, port forwarding de localhost y archivos del proyecto.

API: [JaviDesk](https://github.com/Pinales004/JaviDesk)

## Stack

- Angular 21, componentes standalone, signals, OnPush
- TypeScript 5.9
- @microsoft/signalr para el hub de sesiones
- WebRTC nativo del navegador para video remoto

## Arquitectura

```text
src/app/
  core/       auth-store, interceptor JWT, cliente SignalR
  shared/ui/  button, card, status-dot (presentacionales)
  features/   auth, devices, sessions, settings, history
  layouts/    public-layout (sin loguear), app-layout (logueado)
```

Todo componentizado, una responsabilidad por componente. Reglas en `docs-arquitectura.md`.

## Funcionalidades

- Home con diseño oscuro tipo terminal, conectar como invitado por código.
- Login, registro, recuperación y cambio de contraseña.
- Refresh token rotativo y logout contra el servidor.
- Panel de dispositivos, sesión remota con SignalR, configuración e historial.

## Ejecutar localmente

Requiere Node 24 y la API corriendo en `https://localhost:7001`.

```bash
npm install
npm start
```

La web queda en `http://localhost:4200`. La URL de la API se cambia en `src/environments/environment.ts`.
