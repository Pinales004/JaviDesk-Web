import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { StatusDot } from '../../shared/ui/status-dot/status-dot';
import { AuthApi } from '../auth/auth-api';
import { SessionsApi } from '../sessions/sessions-api';

@Component({
  selector: 'app-home',
  imports: [FormsModule, Button, Card, StatusDot],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="top">
      <div class="logo">&lt;Javi<span>Desk</span>/&gt;</div>
      <nav>
        <app-button variant="ghost" (clicked)="mode.set('login')">Iniciar sesión</app-button>
        <app-button (clicked)="mode.set('register')">Crear cuenta</app-button>
      </nav>
    </header>
    <main class="grid">
      <section>
        <div class="mono green">$ javidesk connect --from browser</div>
        <h1>Tu entorno de desarrollo, <em>desde cualquier lugar.</em></h1>
        <p class="muted">Acceso remoto pensado para devs: pantalla de baja latencia, terminal integrada,
          port forwarding de localhost y archivos del proyecto. Como invitado entras a 1 PC con código;
          con cuenta, todas tus máquinas.</p>
        <div class="row">
          <input class="mono" [(ngModel)]="pairingCode" placeholder="código · 123 456 789" aria-label="Código de la PC destino">
          <app-button (clicked)="connectGuest()">Conectar →</app-button>
        </div>
        <p class="muted">Sin instalar cliente. La PC destino aprueba la conexión.</p>
        @if (error()) { <p role="alert" class="error">{{ error() }}</p> }
        <div class="features">
          <app-card><b class="mono cyan">~/terminal</b><p class="muted">Shell remota en el navegador</p></app-card>
          <app-card><b class="mono cyan">localhost:4200</b><p class="muted">Port forwarding de dev servers</p></app-card>
          <app-card><b class="mono cyan">git push</b><p class="muted">Archivos y clipboard sincronizados</p></app-card>
          <app-card><b class="mono cyan">WebRTC</b><p class="muted">Video H.264 de baja latencia</p></app-card>
        </div>
      </section>
      <section class="term mono" aria-label="Terminal de ejemplo">
        <div><span class="purple">jose&#64;pc-oficina</span>:<span class="cyan">~/JaviDesk</span>$ dotnet run</div>
        <div class="green">✓ API en https://localhost:7001</div>
        <div><span class="purple">jose&#64;pc-oficina</span>:<span class="cyan">~/proyectos</span>$ javidesk status</div>
        <div><app-status-dot [online]="true" />PC Oficina · en línea · control total</div>
        <div><app-status-dot [online]="true" />Laptop Casa · en línea · solo ver</div>
        <div class="yellow">⚠ Sesión de invitado esperando aprobación…</div>
        <div class="code">482 913 706</div>
        <div class="row"><app-button>Aprobar</app-button><app-button variant="ghost">Rechazar</app-button></div>
      </section>
    </main>
    <section class="auth">
      <app-card>
        @if (mode() === 'login') {
          <h2>Iniciar sesión</h2>
          <label>Correo <input [(ngModel)]="email" type="email"></label>
          <label>Contraseña <input [(ngModel)]="password" type="password"></label>
          <app-button (clicked)="login()">Entrar</app-button>
        } @else {
          <h2>Crear cuenta</h2>
          <label>Nombre <input [(ngModel)]="displayName"></label>
          <label>Correo <input [(ngModel)]="email" type="email"></label>
          <label>Contraseña <input [(ngModel)]="password" type="password"></label>
          <app-button (clicked)="register()">Registrarme</app-button>
        }
      </app-card>
    </section>
  `,
  styles: [`
    :host{display:block;max-width:1100px;margin:auto;padding:24px;color:#e5e7eb}
    .top{display:flex;justify-content:space-between;align-items:center}
    .logo{font-family:ui-monospace,monospace;font-weight:900;font-size:23px}.logo span{color:#22d3ee}
    .grid{display:grid;grid-template-columns:1.05fr .95fr;gap:18px;margin-top:24px}
    h1{font-size:40px;line-height:1.05}h1 em{color:#22d3ee;font-style:normal}
    .mono{font-family:ui-monospace,Consolas,monospace}
    .green{color:#4ade80}.cyan{color:#22d3ee}.yellow{color:#facc15}.purple{color:#c084fc}
    .muted{color:#9ca3af;line-height:1.55}.error{color:#f87171}
    .row{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap}
    input{background:#020617;border:1px solid #374151;color:#fff;border-radius:10px;padding:12px;flex:1;min-width:190px}
    input:focus{outline:3px solid #164e63;border-color:#22d3ee}
    .features{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px}
    .term{background:#020617;border:1px solid #164e63;border-radius:16px;padding:18px;font-size:13px;line-height:1.7}
    .code{font-size:30px;letter-spacing:5px;font-weight:900;text-align:center;border:1px dashed #22d3ee;border-radius:12px;padding:13px;margin:12px 0}
    .auth{max-width:420px;margin:22px auto}
    label{display:block;color:#9ca3af;font-size:13px;margin:12px 0}label input{width:100%;margin-top:5px}
    @media(max-width:760px){.grid,.features{grid-template-columns:1fr}h1{font-size:31px}}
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
