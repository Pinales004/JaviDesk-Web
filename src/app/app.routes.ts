import { Routes } from '@angular/router';

const auth = () => import('./features/auth/auth-page').then((m) => m.AuthPage);
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layouts/public-layout/public-layout').then((m) => m.PublicLayout),
    children: [
      {
        path: '',
        title: 'JaviDesk · Acceso remoto para desarrolladores',
        loadComponent: () => import('./features/shared/home').then((m) => m.Home),
      },
      { path: 'login', title: 'Iniciar sesión · JaviDesk', loadComponent: auth },
      { path: 'registro', title: 'Crear cuenta · JaviDesk', loadComponent: auth },
      { path: 'recuperar', title: 'Recuperar contraseña · JaviDesk', loadComponent: auth },
      { path: 'restablecer', title: 'Restablecer contraseña · JaviDesk', loadComponent: auth },
      { path: 'cambiar-clave', title: 'Cambiar contraseña · JaviDesk', loadComponent: auth },
    ],
  },
  {
    path: '',
    loadComponent: () => import('./layouts/app-layout/app-layout').then((m) => m.AppLayout),
    children: [
      {
        path: 'dispositivos',
        title: 'Mis dispositivos · JaviDesk',
        loadComponent: () => import('./features/devices/devices-page').then((m) => m.DevicesPage),
      },
      { path: 'sesion', redirectTo: 'dispositivos' },
      {
        path: 'historial',
        title: 'Historial · JaviDesk',
        loadComponent: () => import('./features/history/history-page').then((m) => m.HistoryPage),
      },
      {
        path: 'configuracion',
        title: 'Configuración · JaviDesk',
        loadComponent: () =>
          import('./features/settings/settings-page').then((m) => m.SettingsPage),
      },
      {
        path: 'sesion/:id',
        title: 'Sesión remota · JaviDesk',
        loadComponent: () =>
          import('./features/sessions/session-page/session-page').then((m) => m.SessionPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
