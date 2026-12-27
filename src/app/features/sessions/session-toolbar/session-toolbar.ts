import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { Button } from '../../../shared/ui/button/button';

@Component({
  selector: 'app-session-toolbar',
  imports: [Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Herramientas de sesión">
      <app-button variant="ghost" (clicked)="tool.emit('screen')">Pantalla</app-button>
      <app-button variant="ghost" (clicked)="tool.emit('terminal')">Terminal</app-button>
      <app-button variant="ghost" (clicked)="tool.emit('files')">Archivos</app-button>
      <app-button variant="ghost" (clicked)="tool.emit('clipboard')">Clipboard</app-button>
      <app-button (clicked)="end.emit()">Terminar</app-button>
    </nav>
  `,
  styles: [`nav{display:flex;gap:8px;flex-wrap:wrap}`]
})
export class SessionToolbar {
  readonly tool = output<string>();
  readonly end = output<void>();
}
