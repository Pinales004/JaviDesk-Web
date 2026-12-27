import { ChangeDetectionStrategy, Component, input } from '@angular/core';
@Component({
  selector: 'app-status-dot',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [class.off]="!online()" aria-hidden="true"></span>`,
  styles: [
    'span{display:inline-block;background:var(--ok);width:8px;height:8px;border-radius:50%;vertical-align:middle}.off{background:var(--muted)}',
  ],
})
export class StatusDot {
  readonly online = input(false);
}
