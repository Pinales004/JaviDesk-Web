import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/shared/home').then(m => m.Home) },
  { path: 'dispositivos', loadComponent: () => import('./features/devices/devices-page').then(m => m.DevicesPage) },
  { path: '**', redirectTo: '' }
];
