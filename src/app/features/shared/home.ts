import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthApi } from '../auth/auth-api';
import { SessionsApi } from '../sessions/sessions-api';

@Component({
  selector: 'app-home',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="top">
      <div class="logo">Javi<span>Desk</span></div>
      <nav>
        <button class="ghost" (click)="mode.set('login')">Iniciar sesión</button>
        <button (click)="mode.set('register')">Crear cuenta gratis</button>
      </nav>
    </header>
    <main class="grid">
      <section class="card hero">
        <span class="tag">Acceso remoto para desarrolladores</span>
        <h1>Controla tu PC desde el navegador, sin instalar nada.</h1>
        <p>Entra como invitado a 1 PC con su código. Con cuenta guardas todas tus máquinas, permisos e historial.</p>
        <label for="code">Código de la PC destino</label>
        <input id="code" [(ngModel)]="pairingCode" placeholder="123 456 789" inputmode="numeric">
        <div class="row">
          <button (click)="connectGuest()">Conectar como invitado</button>
          <button class="ghost" (click)="mode.set('register')">Crear cuenta</button>
        </div>
        <p class="muted">La PC destino debe aprobar la conexión.</p>
        @if (error()) { <p role="alert" class="error">{{ error() }}</p> }
      </section>
      <section class="card">
        @if (mode() === 'login') {
          <h2>Iniciar sesión</h2>
          <label>Correo <input [(ngModel)]="email" type="email"></label>
          <label>Contraseña <input [(ngModel)]="password" type="password"></label>
          <button class="wide" (click)="login()">Entrar</button>
        } @else {
          <h2>Crear cuenta</h2>
          <label>Nombre <input [(ngModel)]="displayName"></label>
          <label>Correo <input [(ngModel)]="email" type="email"></label>
          <label>Contraseña <input [(ngModel)]="password" type="password"></label>
          <button class="wide" (click)="register()">Registrarme</button>
        }
      </section>
    </main>
  `,
  styles: [`
    :host{display:block;max-width:1080px;margin:auto;padding:24px;font-family:Inter,system-ui,sans-serif;color:#111827}
    .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px}
    .logo{font-weight:900;font-size:24px}.logo span{color:#2563eb}
    .grid{display:grid;grid-template-columns:1.15fr .85fr;gap:16px}
    .card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:22px;box-shadow:0 8px 24px rgb(15 23 42/.06)}
    h1{font-size:36px;line-height:1.08}
    .tag{background:#dbeafe;color:#1d4ed8;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:700}
    label{display:block;font-size:13px;color:#4b5563;margin-top:12px}
    input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:11px;margin-top:5px}
    input:focus{outline:3px solid #bfdbfe;border-color:#2563eb}
    button{background:#2563eb;color:#fff;border:0;border-radius:10px;padding:11px 16px;font-weight:700;cursor:pointer}
    button:hover{background:#1d4ed8}.ghost{background:#fff;color:#111827;border:1px solid #d1d5db}
    .row{display:flex;gap:10px;margin-top:14px}.wide{width:100%;margin-top:16px}
    .muted{color:#6b7280;font-size:13px}.error{color:#b91c1c}
    @media(max-width:760px){.grid{grid-template-columns:1fr}}
  `]
})
export class Home {
  private readonly auth = inject(AuthApi);
  private readonly sessions = inject(SessionsApi);
  private readonly router = inject(Router);
  readonly mode = signal<'login' | 'register'>('login');
  readonly error = signal('');
  pairingCode = ''; email = ''; password = ''; displayName = '';

  connectGuest() {
    this.auth.guest().subscribe({
      next: () => this.sessions.create(null, this.pairingCode.replace(/\s/g, '')).subscribe({
        next: () => this.router.navigateByUrl('/dispositivos'),
        error: () => this.error.set('Código inválido o PC no disponible.')
      }),
      error: () => this.error.set('No se pudo iniciar como invitado.')
    });
  }
  login() {
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigateByUrl('/dispositivos'),
      error: () => this.error.set('Correo o contraseña incorrectos.')
    });
  }
  register() {
    this.auth.register(this.email, this.password, this.displayName).subscribe({
      next: () => this.router.navigateByUrl('/dispositivos'),
      error: () => this.error.set('No se pudo crear la cuenta. Revisa los datos.')
    });
  }
}
