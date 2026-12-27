import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Card } from '../../shared/ui/card/card';

@Component({
  selector: 'app-history-page',
  imports: [Card],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Historial de sesiones</h1>
    <app-card><p class="muted">Aún no hay sesiones registradas en esta cuenta.</p></app-card>
  `,
  styles: [`.muted{color:#9ca3af}`]
})
export class HistoryPage {}
