# Arquitectura frontend JaviDesk-Web

- `core/` — servicios singleton de infraestructura: auth-store, interceptor HTTP, SignalR.
- `shared/ui/` — componentes presentacionales reutilizables: button, card, status-dot.
  Sin lógica de negocio ni HTTP; reciben inputs y emiten outputs.
- `features/` — módulos por funcionalidad: auth, devices, sessions.
  Cada feature: página (smart), componentes propios y su servicio API.
- `layouts/` — public-layout (sin loguear) y app-layout (logueado, con menú lateral).
- Todo componentizado: una responsabilidad por componente (SRP), standalone, OnPush,
  signals para estado, `input()`/`output()`, control flow `@if/@for` con `track`.
- Regla de alcance: usado por 1 feature vive en la feature; por 2+ sube a shared.
