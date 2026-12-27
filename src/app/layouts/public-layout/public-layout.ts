import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<main><router-outlet /></main>`,
  styles: [`:host{display:block;background:#070b14;color:#e5e7eb;min-height:100vh}`]
})
export class PublicLayout {}
