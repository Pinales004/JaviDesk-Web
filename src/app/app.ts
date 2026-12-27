import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet, NavigationEnd } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Icon } from './shared/ui/icon';
import { AuthStore } from './core/auth/auth-store';
import { AuthApi } from './features/auth/auth-api';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.css',
  template: `
    <a
      class="skip"
      href="#contenido"
      (click)="$event.preventDefault(); content.focus(); content.scrollIntoView()"
      >Saltar al contenido</a
    >
    <header tabindex="-1" (keydown.escape)="open() && close(menu)" (focusout)="leave($event)">
      <div class="wrap row bar">
        <a class="brand row" routerLink="/" aria-label="JaviDesk, inicio">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <path
              d="M3 8Q3 5 6 5H30Q33 5 33 8V25Q33 28 30 28H21L17 32H10L14 28H6Q3 28 3 25Z"
              fill="currentColor"
            />
            <path
              d="M10 12L15 16.5 10 21M19 21H25"
              stroke="var(--bg)"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            /></svg
          >JaviDesk
        </a>
        <button
          class="toggle"
          #menu
          aria-controls="navigation"
          [attr.aria-expanded]="open()"
          aria-label="Menú"
          (click)="open.set(!open())"
        >
          <jd-icon [name]="open() ? 'close' : 'menu'" />
        </button>
        <nav class="row links" id="navigation" [class.open]="open()" aria-label="Principal">
          <a (click)="open.set(false)" routerLink="/" fragment="funciones">Funciones</a>
          <a (click)="open.set(false)" routerLink="/" fragment="guia">Cómo funciona</a>
          @if (auth.isLoggedIn()) {
            <a routerLink="/dispositivos">Mis dispositivos</a>
          }
        </nav>
        <div class="row actions">
          @if (auth.isLoggedIn()) {
            <a class="btn ghost" routerLink="/cambiar-clave">Cambiar contraseña</a>
            <button class="exit" (click)="logout()">Salir</button>
          } @else {
            <a routerLink="/login">Iniciar sesión</a>
            <a routerLink="/registro" class="btn">Crear cuenta</a>
          }
        </div>
      </div>
    </header>
    @if (auth.logoutWarning()) {
      <p class="wrap error" role="alert">{{ auth.logoutWarning() }}</p>
    }
    <main #content id="contenido" tabindex="-1"><router-outlet /></main>
    <footer>
      <div class="wrap row">
        <span>© 2026 JaviDesk</span
        ><a (click)="open.set(false)" routerLink="/" fragment="guia">Cómo funciona</a>
      </div>
    </footer>
  `,
})
export class App {
  readonly open = signal(false);
  readonly auth = inject(AuthStore);
  private readonly api = inject(AuthApi);
  private readonly router = inject(Router);
  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.open.set(false);
        if (!this.router.parseUrl(event.urlAfterRedirects).fragment)
          document.getElementById('contenido')?.focus({ preventScroll: true });
      }
    });
  }
  close(menu: HTMLButtonElement) {
    this.open.set(false);
    menu.focus();
  }
  leave(event: FocusEvent) {
    if (
      event.relatedTarget instanceof Node &&
      !(event.currentTarget as HTMLElement).contains(event.relatedTarget)
    )
      this.open.set(false);
  }
  logout() {
    this.api.logout();
    void this.router.navigateByUrl('/');
  }
}
