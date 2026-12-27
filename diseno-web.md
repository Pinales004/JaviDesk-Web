# JaviDesk Web · sistema de diseño y verificación

## Decisiones de interfaz

La portada anterior intercalaba el acceso por código con el formulario de cuenta y una terminal de ejemplo que parecía interactiva. La nueva portada prioriza solicitar acceso. La ilustración rotulada Demo no consume eventos ni muestra datos del equipo local. El estado del canal SignalR se comunica por separado del estado de autorización.

- Mantén el contenido principal en `.wrap`, con un máximo de 1240 px y márgenes fluidos. App incluye la única región main, el enlace de salto, la cabecera y el pie. Cada página aporta un h1.
- Usa los colores semánticos de `src/styles.css`. El cian indica la acción principal, el verde indica éxito, el rojo acompaña un error escrito. Usa `--field` para límites interactivos y `--line` para separadores.
- Usa Inter para lectura y JetBrains Mono para códigos. Las variantes latinas WOFF2 se sirven localmente desde Fontsource (OFL 1.1). No hay solicitudes a un CDN de fuentes.
- Espaciado en múltiplos de cuatro mediante `--s1`, `--s2`, `--s3`, `--s4`, `--s6`, `--s8`, `--s12`, `--s16` y `--s24`. Radios de control y panel en `--radius` y `--panel`. Reutiliza `--fast`, `--overlay` y `--shadow`.
- Anchos de referencia para media queries en CSS nativo. A 1100 px las funciones pasan a dos columnas, a 960 se pliega el menú, a 900 la vista previa baja, a 580 el botón ocupa una fila y a 395 las acciones de cabecera pasan a la segunda fila. La ilustración usa el ancho de su contenedor. Las variables CSS ordinarias no se resuelven dentro de las condiciones de media queries.
- Usa enlaces para navegar y botones para acciones. Conserva controles de 44 px, etiquetas visibles, foco, descripciones de error, avisos de estado y movimiento reducido. Los iconos son decorativos y los controles de solo icono reciben un nombre accesible. No conviertas texto remoto en HTML.

## Mapa de cambios

Archivos relativos a la raíz de JaviDesk-Web. Las llaves agrupan extensiones o archivos del mismo directorio.

| Área | Archivos |
| --- | --- |
| Dependencias, estilos y pruebas | package.json, package-lock.json, tsconfig.json, src/styles.css, tests/contrast.test.mjs |
| Navegación en src/app | app.{ts,css}, app.routes.ts, app.config.ts, layouts/public-layout/public-layout.ts, layouts/app-layout/app-layout.ts |
| UI en src/app/shared/ui | icon.ts, button/button.ts, card/card.ts, status-dot/status-dot.ts |
| Portada en src/app/features/shared | home.{ts,html,css}, preview.{ts,css}, desktop.svg |
| Cuenta en src/app | core/auth/auth-store.ts, features/auth/auth-api.ts, features/auth/auth-page.{ts,html} |
| Equipos en src/app/features/devices | devices-page.ts, device-card/device-card.ts |
| Sesión en src/app | core/realtime/signalr.ts, features/sessions/sessions-api.ts, features/sessions/session-page/session-page.ts, features/sessions/session-toolbar/session-toolbar.ts |
| Documentación | README.md, docs-arquitectura.md, diseno-web.md y CONTEXTO_Y_AVANCES.md del backend |

## Flujos

El código es texto de nueve dígitos. Se eliminan espacios al enviar y se conservan ceros iniciales. Una cuenta activa mantiene su identidad. Sin cuenta se solicita el JWT de invitado. El servicio conserva transitoriamente el identificador y el estado de la solicitud hasta abrir la ruta de sesión. No persiste códigos. Una recarga directa muestra estado sin confirmar porque no existe una consulta de estado. Conectar SignalR o recibir una señal de otro cliente no otorga permisos.

Las rutas /login, /registro, /recuperar, /restablecer y /cambiar-clave comparten formularios reactivos y validan solo sus campos activos. Salir borra el estado local. Falta integrar la rotación de refresh tokens y el cierre en el servidor. En despliegues con varias instancias revisar la afinidad de SignalR, pues la negociación local usa JWT sin cookies.

## Verificación local · 27 de diciembre de 2026

Angular 21.2.28 con Node 24. Ejecutar `npm ci`, `npm test`, `npm run build` y seguir README.md para iniciar el entorno. Ejecutar también `npm run lint` para comprobar TypeScript y accesibilidad en plantillas. Las pruebas de contraste verifican pares opacos de tokens, sin evaluar imágenes ni certificar WCAG. Referencias de revisión: [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines), [Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design).

1. Medir scrollWidth frente a clientWidth a 320, 375, 768, 1024, 1440 y 1920 px. Sin desbordamiento horizontal observado en portada, registro, acceso, dispositivos y sesión.
2. Tab y Enter en el código, menú móvil con Escape, foco visible, aviso por longitud y código inválido comprobados. Revisar también con lector de pantalla antes de publicar.
3. Registro, acceso, panel vacío, dispositivo desconectado, cambio de contraseña y aviso de SMTP indisponible comprobados. Sin correo real.
4. Con equipo ficticio aislado se probó solicitud por código, espera de aprobación, canal SignalR y cierre confirmado por API. Se retiraron los registros temporales. Después se verificaron vídeo sintético WebRTC, parada, cancelación del aviso local WPF y rechazo reflejado en Angular.
5. La compilación estima 72,26 kB de transferencia inicial, sin contar rutas diferidas, fuentes e ilustración. SignalR se carga con la página de sesión. No se midieron Core Web Vitals de usuarios reales.

La API comprueba participantes y publica cambios de estado en SignalR. El visor solo recibe vídeo. Quedan pendientes la captura de una ventana real con consentimiento, la reconexión forzada y la entrega SMTP. Consultar el [plan de pruebas](../JaviDesk/docs/Plan-de-pruebas.md).
