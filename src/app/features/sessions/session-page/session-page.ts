import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Signalr } from '../../../core/realtime/signalr';
import { Card } from '../../../shared/ui/card/card';
import { SessionToolbar } from '../session-toolbar/session-toolbar';
import { SessionsApi } from '../sessions-api';

@Component({
  selector: 'app-session-page',
  imports: [Card, SessionToolbar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header>
      <h1>Sesión remota</h1>
      <p class="muted mono">{{ sessionId() }} · {{ status() }}</p>
    </header>
    <app-session-toolbar (tool)="tool.set($event)" (end)="end()" />
    <app-card>
      @switch (tool()) {
        @case ('terminal') { <pre class="mono">$ esperando terminal remota…</pre> }
        @case ('files') { <p class="muted">Transferencia de archivos del proyecto.</p> }
        @case ('clipboard') { <p class="muted">Clipboard compartido.</p> }
        @default { <div class="screen mono">Pantalla remota (WebRTC)</div> }
      }
    </app-card>
  `,
  styles: [`
    .muted{color:#9ca3af}.mono{font-family:ui-monospace,monospace}
    .screen{aspect-ratio:16/9;background:#020617;border:1px solid #164e63;border-radius:12px;display:grid;place-items:center;color:#67e8f9}
    app-session-toolbar{display:block;margin:14px 0}
  `]
})
export class SessionPage implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly signalr = inject(Signalr);
  private readonly sessions = inject(SessionsApi);
  readonly sessionId = signal('');
  readonly status = signal('conectando…');
  readonly tool = signal('screen');

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.sessionId.set(id);
    try {
      await this.signalr.connect(id, () => this.status.set('señal recibida'));
      this.status.set('esperando aprobación de la PC destino');
    } catch { this.status.set('sin conexión en tiempo real'); }
  }
  end() {
    this.sessions.end(this.sessionId()).subscribe({
      next: () => this.router.navigateByUrl('/dispositivos'),
      error: () => this.router.navigateByUrl('/dispositivos')
    });
  }
  ngOnDestroy() { void this.signalr.disconnect(); }
}
