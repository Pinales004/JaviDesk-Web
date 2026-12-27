import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button [class.ghost]="variant() === 'ghost'" [disabled]="disabled()" (click)="clicked.emit()"><ng-content /></button>`,
  styles: [`
    button{background:#22d3ee;color:#04202a;border:0;border-radius:10px;padding:11px 16px;font-weight:800;cursor:pointer}
    button:hover{background:#67e8f9}button:focus-visible{outline:3px solid #164e63}
    .ghost{background:transparent;color:#e5e7eb;border:1px solid #374151}
    button:disabled{opacity:.5;cursor:not-allowed}
  `]
})
export class Button {
  readonly variant = input<'primary' | 'ghost'>('primary');
  readonly disabled = input(false);
  readonly clicked = output<void>();
}
