import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, Observable } from 'rxjs';
import { AuthApi } from './auth-api';
import { Card } from '../../shared/ui/card/card';
import { Button } from '../../shared/ui/button/button';
import { Icon } from '../../shared/ui/icon';

const screens = {
  login: ['Iniciar sesión', 'Accede a tus equipos guardados.', 'Entrar'],
  registro: ['Crear cuenta', 'Reúne tus equipos en un solo lugar.', 'Crear cuenta'],
  recuperar: [
    'Recuperar contraseña',
    'Te enviaremos un código si el correo está registrado.',
    'Solicitar código',
  ],
  restablecer: [
    'Restablecer contraseña',
    'Copia el código del correo. Caduca en 15 minutos.',
    'Guardar contraseña',
  ],
  'cambiar-clave': [
    'Cambiar contraseña',
    'Al guardar tendrás que volver a iniciar sesión en todos tus equipos.',
    'Guardar contraseña',
  ],
};
type Mode = keyof typeof screens;
const required = Validators.required;

@Component({
  selector: 'jd-auth',
  imports: [RouterLink, ReactiveFormsModule, Button, Card, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './auth-page.html',
  styles: [
    `
      :host {
        display: block;
        margin: clamp(32px, 7vw, 96px) auto;
        width: min(460px, 100% - 32px);
      }
      h1 {
        font-size: 1.85rem;
        margin-bottom: 8px;
      }
      p {
        font-size: 0.94rem;
      }
      .input {
        position: relative;
      }
      input {
        background: var(--bg);
      }
      .secret {
        padding-right: 52px;
      }
      button {
        position: absolute;
        right: 2px;
        top: 2px;
        width: 44px;
        height: 44px;
        display: grid;
        place-items: center;
        background: none;
        border: 0;
        color: var(--muted);
      }
      button:hover {
        color: var(--accent);
      }
      form {
        display: grid;
        gap: 20px;
        margin-top: 24px;
      }
      a {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        font-size: 0.9rem;
      }
      .next {
        text-align: center;
        margin-top: 16px;
      }
      .forgot {
        justify-self: end;
        margin-block: -12px;
      }
      small {
        display: block;
        color: var(--muted);
        margin-top: 6px;
      }
      .notice {
        margin-top: 24px;
        color: var(--ok);
      }
      .btn {
        display: flex;
        margin-top: 20px;
      }
      jd-icon.mark {
        color: var(--accent);
        margin-bottom: 16px;
      }
    `,
  ],
})
export class AuthPage {
  private readonly api = inject(AuthApi);
  private readonly router = inject(Router);
  private readonly destroy = inject(DestroyRef);
  readonly mode = inject(ActivatedRoute).snapshot.routeConfig!.path as Mode;
  readonly screen = screens[this.mode];
  readonly error = signal('');
  readonly busy = signal(false);
  readonly done = signal(false);
  readonly fields = [
    {
      id: 'displayName',
      label: 'Nombre',
      type: 'text',
      auto: 'name',
      rules: [required, Validators.pattern(/\S/), Validators.maxLength(120)],
      message: 'Escribe tu nombre, de hasta 120 caracteres.',
      show: this.mode === 'registro',
    },
    {
      id: 'email',
      label: 'Correo electrónico',
      type: 'email',
      auto: 'username',
      rules: [required, Validators.email, Validators.maxLength(256)],
      message: 'Escribe una dirección de correo válida.',
      show: this.mode !== 'cambiar-clave',
    },
    {
      id: 'token',
      label: 'Código de recuperación',
      type: 'text',
      auto: 'one-time-code',
      rules: [required, Validators.maxLength(1024)],
      message: 'Pega el código que recibiste por correo.',
      show: this.mode === 'restablecer',
    },
    {
      id: 'password',
      label: this.mode === 'login' ? 'Contraseña' : 'Contraseña actual',
      type: 'password',
      auto: 'current-password',
      rules: [required],
      message: 'Escribe tu contraseña.',
      show: this.mode === 'login' || this.mode === 'cambiar-clave',
    },
    {
      id: 'newPassword',
      label: this.mode === 'registro' ? 'Contraseña' : 'Nueva contraseña',
      type: 'password',
      auto: 'new-password',
      rules: [required, Validators.minLength(12), Validators.maxLength(256), Validators.pattern(/\S/)],
      message: 'Usa entre 12 y 256 caracteres.',
      show: ['registro', 'restablecer', 'cambiar-clave'].includes(this.mode),
    },
  ]
    .filter((f) => f.show)
    .map((f) => ({
      ...f,
      reveal: signal(false),
      control: new FormControl('', { nonNullable: true, validators: f.rules }),
    }));
  readonly form = new FormGroup<Record<string, FormControl<string>>>(
    Object.fromEntries(this.fields.map((f) => [f.id, f.control])),
  );

  submit() {
    if (this.busy()) return;
    this.error.set('');
    this.form.markAllAsTouched();
    const invalid = this.fields.find((f) => f.control.invalid);
    if (invalid) {
      document.getElementById(invalid.id)?.focus();
      return;
    }
    const { email, password, displayName, newPassword, token } = this.form.getRawValue();
    const requests: Record<Mode, () => Observable<unknown>> = {
      login: () => this.api.login(email, password),
      registro: () => this.api.register(email, newPassword, displayName.trim()),
      recuperar: () => this.api.forgot(email),
      restablecer: () => this.api.reset(email, token.trim(), newPassword),
      'cambiar-clave': () => this.api.change(password, newPassword),
    };
    this.busy.set(true);
    requests[this.mode]()
      .pipe(
        takeUntilDestroyed(this.destroy),
        finalize(() => this.busy.set(false)),
      )
      .subscribe({
        next: () => {
          this.form.reset();
          if (this.mode === 'login' || this.mode === 'registro')
            void this.router.navigateByUrl('/dispositivos');
          else {
            if (this.mode !== 'recuperar') this.api.logout();
            this.done.set(true);
          }
        },
        error: (e) => this.error.set(this.message(e.status)),
      });
  }
  private message(status: number) {
    if (status === 429) return 'Demasiados intentos. Espera cinco minutos y vuelve a intentarlo.';
    if (status === 503 && this.mode === 'recuperar')
      return 'El correo de recuperación no está disponible en este momento.';
    if (!status || status >= 500) return 'El servidor no está disponible. Inténtalo de nuevo más tarde.';
    if (status === 409)
      return 'Ya hay una cuenta con este correo. Inicia sesión o recupera tu contraseña.';
    if (this.mode === 'login') return 'Correo o contraseña incorrectos.';
    if (this.mode === 'restablecer')
      return 'Comprueba que el código siga vigente y usa una contraseña diferente.';
    if (this.mode === 'cambiar-clave')
      return status === 401 || status === 403
        ? 'Inicia sesión con tu cuenta para cambiar la contraseña.'
        : 'Comprueba tu contraseña actual y elige una diferente.';
    return 'Revisa los datos del formulario.';
  }
}
