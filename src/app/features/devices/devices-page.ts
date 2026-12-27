import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, HostListener, inject, OnInit, signal, viewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer } from '@angular/platform-browser';
import { AuthResponse } from '../../core/auth/auth-store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { finalize, Subscription, timer } from 'rxjs';
import { DeviceCard } from './device-card/device-card';
import { Device, DevicesApi } from './devices-api';
import { SessionsApi } from '../sessions/sessions-api';
import { Icon } from '../../shared/ui/icon';
import { Card } from '../../shared/ui/card/card';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-devices-page',
  imports: [DeviceCard, RouterLink, Icon, Card],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="row">
      <h1>Mis dispositivos</h1>
      @if (!sharing()) {
        <button class="btn" (click)="startSharing()">Obtener mi código</button>
      }
    </header>
    @if (sharing()) {
      @if (preparing()) {
        <p role="status">Cargando el panel para compartir…</p>
      }
      <iframe
        #sharingFrame
        title="Código y solicitudes para compartir"
        [src]="shareUrl"
        allow="display-capture"
        [hidden]="preparing()"
      ></iframe>
    }
    @if (error()) {
      <p role="alert" class="error">{{ error() }}</p>
    }
    @if (loading()) {
      <p class="row" role="status"><span class="busy"></span>Cargando equipos…</p>
    } @else if (failed()) {
      <div class="row">
        <button class="btn ghost" (click)="load()">Reintentar</button
        ><a routerLink="/login">Iniciar sesión</a>
      </div>
    } @else if (!devices().length) {
      <app-card>
        <jd-icon name="monitor" [size]="36" />
        <h2>Aún no hay equipos guardados</h2>
        <p>Genera un código para que otra persona pueda solicitar ver tu pantalla.</p>
      </app-card>
    } @else {
      <section class="grid" aria-label="Equipos guardados">
        @for (device of devices(); track device.id) {
          <app-device-card [device]="device" [pending]="pending()" (connect)="connect($event)" />
        }
      </section>
    }
  `,
  styles: [
    `
      header {
        justify-content: space-between;
        flex-wrap: wrap;
        margin-bottom: 32px;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 310px), 1fr));
        gap: 16px;
      }
      iframe {
        display: block;
        width: 100%;
        height: 350px;
        border: 0;
        margin-bottom: 24px;
      }
      iframe[hidden] {
        display: none;
      }
      app-card {
        text-align: center;
      }
      jd-icon {
        color: var(--accent);
      }
      h2 {
        margin-block: 16px 8px;
      }
      p {
        margin-bottom: 24px;
      }
      a {
        display: inline-flex;
        min-height: 44px;
        align-items: center;
      }
    `,
  ],
})
export class DevicesPage implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly agentUrl = new URL('/compartir/index.html?integrado', environment.apiUrl);
  readonly shareUrl = inject(DomSanitizer).bypassSecurityTrustResourceUrl(this.agentUrl.href);
  readonly sharing = signal(false);
  readonly preparing = signal(false);
  private readonly sharingFrame = viewChild<ElementRef<HTMLIFrameElement>>('sharingFrame');
  private frame: Window | null = null;
  private panelTimeout?: Subscription;

  startSharing() {
    this.error.set('');
    this.preparing.set(true);
    this.sharing.set(true);
    this.panelTimeout = timer(10000).pipe(takeUntilDestroyed(this.destroy)).subscribe(() => {
      this.sharing.set(false);
      this.preparing.set(false);
      this.error.set('No se pudo cargar el panel. Comprueba la conexión con la API e inténtalo de nuevo.');
    });
  }

  private openSharing(frame: Window) {
    if (this.frame === frame) return;
    this.panelTimeout?.unsubscribe();
    this.frame = frame;
    this.http.post<{ data: AuthResponse }>(environment.apiUrl + '/auth/sharing-session', {}, { timeout: 15000 })
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: ({ data }) => {
          frame.postMessage({ type: 'javidesk-sharing-session', session: data }, this.agentUrl.origin);
          this.preparing.set(false);
        },
        error: () => {
          this.frame = null;
          this.sharing.set(false);
          this.preparing.set(false);
          this.error.set('No pudimos generar el código. Comprueba tu sesión e inténtalo de nuevo.');
        },
      });
  }

  @HostListener('window:message', ['$event'])
  onSharingMessage(event: MessageEvent) {
    const frame = this.sharingFrame()?.nativeElement.contentWindow;
    if (event.origin !== this.agentUrl.origin || !frame || event.source !== frame) return;
    const type = event.data?.type;
    if (type === 'javidesk-sharing-ready') {
      this.openSharing(frame);
      return;
    }
    if (type !== 'javidesk-sharing-ended' && type !== 'javidesk-sharing-failed') return;
    this.frame = null;
    this.sharing.set(false);
    this.preparing.set(false);
    this.load();
    if (type === 'javidesk-sharing-failed')
      this.error.set('No pudimos vincular este navegador. Intenta generar el código de nuevo.');
  }
  private readonly api = inject(DevicesApi);
  private readonly sessions = inject(SessionsApi);
  private readonly router = inject(Router);
  private readonly destroy = inject(DestroyRef);
  readonly devices = signal<Device[]>([]);
  readonly error = signal('');
  readonly loading = signal(false);
  readonly failed = signal(false);
  readonly pending = signal('');
  ngOnInit() {
    this.load();
  }
  load() {
    this.loading.set(true);
    this.error.set('');
    this.failed.set(false);
    this.api
      .list()
      .pipe(
        takeUntilDestroyed(this.destroy),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (r) => this.devices.set(r.data),
        error: (e) => {
          this.failed.set(true);
          this.error.set(
            e.status === 401
              ? 'Inicia sesión para consultar tus equipos.'
              : 'No se pudieron cargar tus equipos.',
          );
        },
      });
  }
  connect(device: Device) {
    if (this.pending() || !device.isOnline) return;
    this.pending.set(device.id);
    this.error.set('');
    this.sessions
      .create(device.id, null)
      .pipe(
        takeUntilDestroyed(this.destroy),
        finalize(() => this.pending.set('')),
      )
      .subscribe({
        next: (r) => void this.router.navigate(['/sesion', r.data.id]),
        error: () => this.error.set('No se pudo solicitar la conexión. Vuelve a intentarlo.'),
      });
  }
}
