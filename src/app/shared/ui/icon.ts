import { ChangeDetectionStrategy, Component, input } from '@angular/core';

const paths = {
  monitor: 'M4 4h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM12 18v3m-4 0h8',
  terminal: 'M4 6l6 6-6 6m8 0h8',
  ports: 'M3 7h17l-4-4m4 4-4 4M21 17H4l4 4m-4-4 4-4',
  folder: 'M2 7V5q0-1 2-1h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2ZM2 10h20',
  shield: 'M12 2l9 4v5q0 7-9 11-9-4-9-11V6ZM8 12l3 3 5-6',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  keyboard:
    'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM6 9h.1m4 0h.1m4 0h.1m4 0h.1M6 12h.1m4 0h.1m4 0h.1m4 0h.1M9 15h6',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  signal: 'M4 19v-2m5 2v-6m5 6V9m5 10V5',
  lock: 'M6 10h12q2 0 2 2v8q0 1-2 1H6q-2 0-2-1v-8q0-2 2-2ZM7 10V7a5 5 0 0110 0v3m-5 5v2',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M19 5 5 19',
  eye: 'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  hide: 'M3 3l18 18M9 5q7-2 13 7l-3 4M5 8l-3 4q5 9 14 6',
  branch: 'M6 3v12m3 3a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm12-12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM18 9q0 8-9 8',
  chevron: 'M6 9l6 6 6-6',
};
@Component({
  selector: 'jd-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  styles: [':host{display:inline-flex;flex:none}'],
  template: `<svg
    [attr.width]="size()"
    [attr.height]="size()"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path [attr.d]="paths[name()]" />
  </svg>`,
})
export class Icon {
  readonly paths = paths;
  readonly name = input.required<keyof typeof paths>();
  readonly size = input(20);
}
