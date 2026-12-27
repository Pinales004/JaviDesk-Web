import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-status-dot',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [class.off]="!online()" [attr.aria-label]="online() ? 'En línea' : 'Fuera de línea'"></span>`,
  styles: [`span{width:9px;height:9px;border-radius:50%;background:#22c55e;display:inline-block;margin-right:7px}.off{background:#6b7280}`]
})
export class StatusDot { readonly online = input(false); }
