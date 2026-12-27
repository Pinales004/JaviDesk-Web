import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Button } from '../../../shared/ui/button/button';
@Component({
  selector: 'app-session-toolbar',
  imports: [Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <nav aria-label="Información de herramientas">
    @for (item of tools; track item) {
      <button class="btn ghost" [attr.aria-pressed]="active() === item" (click)="tool.emit(item)">
        {{ item }}
      </button>
    }
    <app-button [loading]="ending()" (clicked)="end.emit()">{{
      ending() ? 'Finalizando…' : 'Finalizar sesión'
    }}</app-button>
  </nav>`,
  styles: [
    'nav{display:flex;gap:8px;flex-wrap:wrap}button[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}app-button{margin-left:auto}',
  ],
})
export class SessionToolbar {
  readonly tools = ['Pantalla', 'Terminal', 'Archivos', 'Portapapeles'];
  readonly active = input.required<string>();
  readonly ending = input(false);
  readonly tool = output<string>();
  readonly end = output<void>();
}
