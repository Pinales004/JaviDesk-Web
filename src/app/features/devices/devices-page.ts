import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { DeviceCard } from './device-card/device-card';
import { Device, DevicesApi } from './devices-api';
import { SessionsApi } from '../sessions/sessions-api';

@Component({
  selector: 'app-devices-page',
  imports: [DeviceCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Mis dispositivos</h1>
    @if (error()) { <p role="alert" class="error">{{ error() }}</p> }
    <main class="grid">
      @for (device of devices(); track device.id) {
        <app-device-card [device]="device" (connect)="connect($event)" />
      } @empty {
        <p class="muted">Aún no tienes dispositivos guardados. Agrega tu primera PC desde el agente.</p>
      }
    </main>
  `,
  styles: [`.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}.muted{color:#9ca3af}.error{color:#f87171}`]
})
export class DevicesPage implements OnInit {
  private readonly api = inject(DevicesApi);
  private readonly sessions = inject(SessionsApi);
  private readonly router = inject(Router);
  readonly devices = signal<Device[]>([]);
  readonly error = signal('');

  ngOnInit() {
    this.api.list().subscribe({
      next: r => this.devices.set(r.data),
      error: () => this.error.set('No se pudieron cargar los dispositivos.')
    });
  }
  connect(device: Device) {
    this.sessions.create(device.id, null).subscribe({
      next: r => this.router.navigate(['/sesion', r.data.id]),
      error: () => this.error.set('No se pudo crear la sesión.')
    });
  }
}
