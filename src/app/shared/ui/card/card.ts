import { ChangeDetectionStrategy, Component } from '@angular/core';
@Component({
  selector: 'app-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content/>',
  styles: [
    ':host{display:block;padding:clamp(20px,4vw,32px);border:var(--border);border-radius:var(--panel);background:var(--surface)}',
  ],
})
export class Card {}
