import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  readonly token = signal<string | null>(sessionStorage.getItem('javidesk_token'));
  readonly isGuest = signal(false);
  readonly isLoggedIn = () => !!this.token() && !this.isGuest();

  save(token: string, isGuest: boolean) {
    sessionStorage.setItem('javidesk_token', token);
    this.token.set(token);
    this.isGuest.set(isGuest);
  }
  clear() {
    sessionStorage.removeItem('javidesk_token');
    this.token.set(null);
    this.isGuest.set(false);
  }
}
