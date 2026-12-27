import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
@Component({
  selector: 'app-app-layout',
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<div class="wrap"><router-outlet/></div>',
  styles: ['.wrap{padding-block:var(--s12)}'],
})
export class AppLayout {}
