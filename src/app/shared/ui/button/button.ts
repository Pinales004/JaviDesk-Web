import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
@Component({
  selector: 'app-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button
    class="btn"
    [class.ghost]="variant() === 'ghost'"
    [type]="type()"
    [disabled]="disabled() || loading()"
    (click)="clicked.emit()"
  >
    @if (loading()) {
      <span class="busy" aria-hidden="true"></span>
    }
    <ng-content />
  </button>`,
  styles: [':host{display:inline-flex}button{width:100%;min-height:inherit} :host{min-height:44px}'],
})
export class Button {
  readonly variant = input<'primary' | 'ghost'>('primary');
  readonly type = input<'submit' | 'button'>('button');
  readonly disabled = input(false);
  readonly loading = input(false);
  readonly clicked = output<void>();
}
