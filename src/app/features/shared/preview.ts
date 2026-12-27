import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Icon } from '../../shared/ui/icon';
import { StatusDot } from '../../shared/ui/status-dot/status-dot';

@Component({
  selector: 'jd-preview',
  imports: [Icon, StatusDot],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <figure
    aria-label="Demostración de una sesión remota con terminal. Ilustración sin conexión real."
  >
    <figcaption class="row">
      <jd-icon name="monitor" [size]="18" /> dev-workstation <span>Demo</span>
      <strong class="row"><app-status-dot [online]="true" />Conectado</strong>
    </figcaption>
    <div class="desktop mono" aria-hidden="true">
      <div class="terminal">
        <div class="title"><i></i><i></i><i></i><span>Terminal</span></div>
        <div class="shell">
          <div><b>➜</b>&nbsp;<em>~/workspace</em>&nbsp;<span>git:(<u>main</u>)</span></div>
          <div><b>$</b> npm run dev</div>
          <div class="out"><u>VITE</u> v7.0.0 <small>ready in</small> 218 ms</div>
          <div><u>➜</u> Local: <b>http://localhost:5173/</b></div>
          <div class="prompt"><b>$</b>&nbsp;<s></s></div>
        </div>
      </div>
    </div>
    <div class="strip row mono" aria-hidden="true">
      <jd-icon name="signal" [size]="16" /> 24 ms <span></span> 1920 × 1080
      <div class="tools row">
        <jd-icon name="terminal" [size]="18" /><jd-icon name="folder" [size]="17" /><jd-icon
          name="expand"
          [size]="17"
        />
      </div>
    </div>
  </figure>`,
  styleUrl: './preview.css',
})
export class Preview {}
