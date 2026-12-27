import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Button } from '../../shared/ui/button/button';
import { Icon } from '../../shared/ui/icon';
import { AuthApi } from '../auth/auth-api';
import { AuthStore } from '../../core/auth/auth-store';
import { SessionsApi } from '../sessions/sessions-api';
import { Preview } from './preview';

@Component({
  selector: 'app-home',
  imports: [ReactiveFormsModule, Button, Icon, Preview],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly auth = inject(AuthApi);
  private readonly store = inject(AuthStore);
  private readonly sessions = inject(SessionsApi);
  private readonly router = inject(Router);
  private readonly destroy = inject(DestroyRef);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly code = new FormControl('', {
    nonNullable: true,
    validators: (control) =>
      /^\d{9}$/.test(control.value.replace(/\s/g, '')) ? null : { format: true },
  });
  readonly form = new FormGroup({ code: this.code });
  readonly features = [
    {
      icon: 'monitor',
      name: 'Acceso remoto',
      text: 'Solicita acceso con un código de nueve dígitos o elige un equipo guardado.',
    },
    {
      icon: 'terminal',
      name: 'Terminal integrada',
      text: 'Ejecuta comandos en el equipo remoto desde una consola web.',
    },
    {
      icon: 'ports',
      name: 'Port forwarding',
      text: 'Abre en tu navegador los puertos de desarrollo del equipo remoto.',
    },
    {
      icon: 'folder',
      name: 'Archivos y portapapeles',
      text: 'Transfiere archivos y comparte texto entre los dos equipos.',
    },
  ] as const;

  connect(field: HTMLInputElement) {
    if (this.busy()) return;
    if (this.code.invalid) {
      field.focus();
      return;
    }
    const code = this.code.value.replace(/\s/g, '');
    this.error.set('');
    this.busy.set(true);
    // Una cuenta activa conserva su identidad al solicitar acceso por código.
    const request = () => this.sessions.create(null, code);
    const result = this.store.hasSession() ? request() : this.auth.guest().pipe(switchMap(request));
    result
      .pipe(
        takeUntilDestroyed(this.destroy),
        finalize(() => this.busy.set(false)),
      )
      .subscribe({
        next: ({ data }) => void this.router.navigate(['/sesion', data.id]),
        error: (e) =>
          this.error.set(
            e.status === 400
              ? 'Código inválido o equipo no disponible. Comprueba el código.'
              : e.status === 401
                ? 'Tu sesión ha caducado. Vuelve a iniciar sesión.'
                : 'No se pudo conectar con el servidor. Inténtalo de nuevo.',
          ),
      });
  }
}
