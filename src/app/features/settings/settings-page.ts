import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthStore } from '../../core/auth/auth-store';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';

@Component({
  selector: 'app-settings-page',
  imports: [Button, Card, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Configuración</h1>
    <app-card>
      <h2>Cuenta</h2>
      <p class="muted">{{ store.isGuest() ? 'Estás como invitado: 1 PC, sin dispositivos guardados.' : 'Cuenta activa con dispositivos guardados.' }}</p>
      <div class="row">
        <a routerLink="/cambiar-clave">Cambiar contraseña</a>
        <app-button variant="ghost" (clicked)="logout()">Cerrar sesión</app-button>
      </div>
      @if (store.logoutWarning()) { <p role="alert" class="warn">{{ store.logoutWarning() }}</p> }
    </app-card>
  `,
  styles: [`.muted{color:#9ca3af}.row{display:flex;gap:14px;align-items:center;margin-top:14px}a{color:#22d3ee}.warn{color:#facc15}`]
})
export class SettingsPage {
  readonly store = inject(AuthStore);
  private readonly router = inject(Router);
  async logout() { await this.store.logout(); await this.router.navigateByUrl('/'); }
}
