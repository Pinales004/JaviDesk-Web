import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Button } from '../../../shared/ui/button/button';
import { Card } from '../../../shared/ui/card/card';
import { StatusDot } from '../../../shared/ui/status-dot/status-dot';
import { Device } from '../devices-api';
@Component({
  selector: 'app-device-card',
  imports: [Button, Card, StatusDot],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <app-card>
    <h2>{{ device().name }}</h2>
    <p class="row">
      <app-status-dot [online]="device().isOnline" />{{
        device().isOnline ? 'En línea' : 'Fuera de línea'
      }}
      · {{ device().operatingSystem || 'Sistema desconocido' }}
    </p>
    <app-button
      [disabled]="!device().isOnline || !!pending()"
      [loading]="pending() === device().id"
      (clicked)="connect.emit(device())"
    >
      {{ pending() === device().id ? 'Conectando…' : 'Conectar' }}
    </app-button>
  </app-card>`,
  styles: ['app-card{overflow-wrap:anywhere}p{margin:12px 0 24px;font-size:.9rem}'],
})
export class DeviceCard {
  readonly device = input.required<Device>();
  readonly pending = input('');
  readonly connect = output<Device>();
}
