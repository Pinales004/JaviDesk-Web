import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section><ng-content /></section>`,
  styles: [`section{background:#0b1220;border:1px solid #1f2937;border-radius:16px;padding:20px}`]
})
export class Card {}
