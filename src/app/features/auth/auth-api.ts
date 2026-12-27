import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AuthResponse { accessToken: string; expiresInMinutes: number; isGuest: boolean; maxDevices: number; }

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  readonly token = signal<string | null>(sessionStorage.getItem('javidesk_token'));
  readonly isGuest = signal(false);

  login(email: string, password: string) {
    return this.http.post<{ data: AuthResponse }>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(tap(r => this.save(r.data)));
  }
  register(email: string, password: string, displayName: string) {
    return this.http.post<{ data: AuthResponse }>(`${environment.apiUrl}/auth/register`, { email, password, displayName })
      .pipe(tap(r => this.save(r.data)));
  }
  guest() {
    return this.http.post<{ data: AuthResponse }>(`${environment.apiUrl}/auth/guest`, {})
      .pipe(tap(r => this.save(r.data)));
  }
  logout() { sessionStorage.removeItem('javidesk_token'); this.token.set(null); }
  private save(data: AuthResponse) {
    sessionStorage.setItem('javidesk_token', data.accessToken);
    this.token.set(data.accessToken);
    this.isGuest.set(data.isGuest);
  }
}
