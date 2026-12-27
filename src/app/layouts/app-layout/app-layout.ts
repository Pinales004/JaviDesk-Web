import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-app-layout',
  imports: [RouterLink, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="shell">
      <aside>
        <div class="logo">&lt;Javi<span>Desk</span>/&gt;</div>
        <nav>
          <a routerLink="/dispositivos">Dispositivos</a>
          <a routerLink="/sesion">Sesión remota</a>
          <a routerLink="/historial">Historial</a>
          <a routerLink="/configuracion">Configuración</a>
        </nav>
      </aside>
      <main><router-outlet /></main>
    </div>
  `,
  styles: [`
    :host{display:block;background:#070b14;color:#e5e7eb;min-height:100vh}
    .shell{display:grid;grid-template-columns:220px 1fr;min-height:100vh}
    aside{border-right:1px solid #1f2937;padding:22px}
    .logo{font-family:ui-monospace,monospace;font-weight:900;font-size:21px;margin-bottom:24px}
    .logo span{color:#22d3ee}
    nav{display:grid;gap:6px}a{color:#d1d5db;text-decoration:none;padding:10px;border-radius:9px}
    a:hover{background:#111827}main{padding:24px}
    @media(max-width:760px){.shell{grid-template-columns:1fr}aside{border-right:0}}
  `]
})
export class AppLayout {}
