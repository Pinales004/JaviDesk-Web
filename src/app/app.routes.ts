import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layouts/public-layout/public-layout').then(m => m.PublicLayout),
    children: [
      { path: '', loadComponent: () => import('./features/shared/home').then(m => m.Home) }
    ]
  },
  {
    path: '',
    loadComponent: () => import('./layouts/app-layout/app-layout').then(m => m.AppLayout),
    children: [
      { path: 'dispositivos', loadComponent: () => import('./features/devices/devices-page').then(m => m.DevicesPage) },
      { path: 'sesion/:id', loadComponent: () => import('./features/sessions/session-page/session-page').then(m => m.SessionPage) }
    ]
  },
  { path: '**', redirectTo: '' }
];
