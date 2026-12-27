import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { Device, DevicesApi } from './devices-api';

@Component({
  selector: 'app-devices-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="top"><div class="logo">Javi<span>Desk</span></div><strong>Mis dispositivos</strong></header>
    <main class="grid">
      @for (device of devices(); track device.id) {
        <article class="card">
          <h2><span class="dot" [class.off]="!device.isOnline"></span>{{ device.name }}</h2>
          <p>{{ device.operatingSystem ?? 'Windows' }} · {{ device.isOnline ? 'En línea' : 'Fuera de línea' }}</p>
          <button [disabled]="!device.isOnline">Conectar</button>
        </article>
      } @empty {
        <p>Aún no tienes dispositivos guardados. Agrega tu primera PC.</p>
      }
    </main>
  `,
  styles: [`
    :host{display:block;max-width:1080px;margin:auto;padding:24px;font-family:Inter,system-ui,sans-serif}
    .top{display:flex;justify-content:space-between;margin-bottom:20px}
    .logo{font-weight:900;font-size:24px}.logo span{color:#2563eb}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}
    .card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:18px}
    .dot{width:9px;height:9px;border-radius:50%;background:#16a34a;display:inline-block;margin-right:7px}
    .off{background:#9ca3af}
    button{background:#2563eb;color:#fff;border:0;border-radius:10px;padding:10px 14px;font-weight:700}
    button:disabled{background:#e5e7eb;color:#6b7280}
  `]
})
export class DevicesPage implements OnInit {
  private readonly api = inject(DevicesApi);
  readonly devices = signal<Device[]>([]);
  ngOnInit() { this.api.list().subscribe(r => this.devices.set(r.data)); }
}
