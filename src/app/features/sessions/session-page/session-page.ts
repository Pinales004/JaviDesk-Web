import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { distinctUntilChanged, finalize, map } from 'rxjs';
import { Signalr } from '../../../core/realtime/signalr';
import { Card } from '../../../shared/ui/card/card';
import { SessionToolbar } from '../session-toolbar/session-toolbar';
import { SessionsApi } from '../sessions-api';
import { Viewer } from './viewer';

@Component({
  selector: 'app-session-page',
  imports: [Card, SessionToolbar, RouterLink],
  providers: [Viewer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <h1>Sesión remota</h1>
    <div role="status">
      <h2>{{ status() }}</h2>
      @if (!finished()) {
        <p>
          Referencia <strong class="mono">{{ reference() }}</strong> · {{ channel.status() }}
        </p>
        <p>{{ viewer.notice() }}</p>
      }
    </div>
    @if (error()) {
      <p class="error" role="alert">{{ error() }}</p>
    }
    @if (finished()) {
      <a routerLink="/" class="btn">Volver al inicio</a>
    } @else {
      <app-session-toolbar
        [ending]="ending()"
        [active]="tool()"
        (tool)="tool.set($event)"
        (end)="end()"
      />
      @if (tool() !== 'Pantalla') {
        <app-card
          ><h2>{{ tool() }} · En desarrollo</h2>
          <p>Esta versión solo permite ver vídeo.</p></app-card
        >
      } @else if (viewer.stream(); as stream) {
        <video
          [srcObject]="stream"
          autoplay
          [muted]="true"
          muted
          playsinline
          aria-label="Pantalla remota sin audio"
        ></video>
      } @else {
        <app-card
          ><p>{{ approved() ? 'La sesión fue aprobada. La imagen aparecerá cuando conecte el vídeo.' :
            'La imagen aparecerá cuando el equipo de destino acepte y elija qué compartir.' }}</p></app-card
        >
      }
    }`,
  styles: [
    `
      h2 {
        font-size: 1.18rem;
        margin: 16px 0 8px;
      }
      app-session-toolbar,
      .btn {
        display: flex;
        margin-block: 24px;
      }
      app-card {
        text-align: center;
      }
      app-card p {
        max-width: 56ch;
        margin: auto;
      }
      video {
        display: block;
        width: 100%;
        max-height: 75vh;
        background: #000;
      }
    `,
  ],
})
export class SessionPage implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  readonly channel = inject(Signalr);
  readonly viewer = inject(Viewer);
  private readonly sessions = inject(SessionsApi);
  private readonly destroy = inject(DestroyRef);
  private id = '';
  readonly reference = signal('');
  readonly status = signal('');
  readonly approved = signal(false);
  readonly tool = signal('Pantalla');
  readonly ending = signal(false);
  readonly error = signal('');
  readonly finished = signal(false);
  private version = 0;

  ngOnInit() {
    this.route.paramMap
      .pipe(
        map((p) => p.get('id') ?? ''),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroy),
      )
      .subscribe((id) => {
        this.id = id;
        this.version++;
        this.reference.set(id.slice(0, 8).toUpperCase());
        this.viewer.close();
        void this.channel.disconnect();
        this.error.set('');
        this.finished.set(false);
        this.update(this.sessions.takeStatus(id));
        this.sync(true);
      });
  }
  private sync(connect = false) {
    const id = this.id,
      version = this.version;
    this.sessions
      .get(id)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: ({ data }) => {
          if (this.version !== version || this.finished()) return;
          this.update(data.status);
          if (!connect || this.finished()) return;
          void this.channel.connect(
            id,
            (type, payload) => {
              if (type === 'offer' && !this.finished()) void this.viewer.receive(id, payload);
            },
            (status) => this.update(status),
            () => this.sync(),
            () => this.viewer.close(),
          );
        },
        error: () => {
          if (this.version !== version) return;
          this.error.set('No se pudo verificar la sesión. Comprueba tu acceso.');
          this.finish();
        },
      });
  }
  private update(state: number) {
    this.version++;
    this.approved.set(state === 2);
    this.status.set(
      [
        'Verificando solicitud…',
        'Esperando aprobación',
        'Sesión aprobada',
        'Sesión finalizada',
        'Solicitud rechazada',
      ][state] ?? 'Estado desconocido',
    );
    if (state === 3 || state === 4) this.finish();
  }
  private finish() {
    this.finished.set(true);
    this.viewer.close();
    void this.channel.disconnect();
  }
  end() {
    if (this.ending()) return;
    const id = this.id;
    this.ending.set(true);
    this.error.set('');
    this.viewer.close();
    this.sessions
      .end(id)
      .pipe(
        takeUntilDestroyed(this.destroy),
        finalize(() => this.ending.set(false)),
      )
      .subscribe({
        next: () => {
          if (id === this.id) this.update(3);
        },
        error: () => {
          if (id === this.id) this.error.set('No se pudo confirmar el cierre. Vuelve a intentarlo.');
        },
      });
  }
  ngOnDestroy() {
    this.finish();
  }
}
