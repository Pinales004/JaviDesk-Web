import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Button } from '../../../shared/ui/button/button';
import { Card } from '../../../shared/ui/card/card';
import { StatusDot } from '../../../shared/ui/status-dot/status-dot';
import { Device } from '../devices-api';

@Component({
  selector: 'app-device-card',
  imports: [Button, Card, StatusDot],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-card>
      <h2><app-status-dot [online]="device().isOnline" />{{ device().name }}</h2>
      <p>{{ device().operatingSystem ?? 'Windows' }} · {{ device().isOnline ? 'En línea' : 'Fuera de línea' }}</p>
      <app-button [disabled]="!device().isOnline" (clicked)="connect.emit(device())">Conectar</app-button>
    </app-card>
  `,
  styles: [`h2{margin:0 0 8px;font-size:17px}p{color:#9ca3af}`]
})
export class DeviceCard {
  readonly device = input.required<Device>();
  readonly connect = output<Device>();
}
