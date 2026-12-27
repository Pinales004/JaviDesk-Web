import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthStore } from '../../core/auth/auth-store';

export interface AuthResponse { accessToken: string; expiresInMinutes: number; isGuest: boolean; maxDevices: number; }

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly store = inject(AuthStore);

  login(email: string, password: string) {
    return this.http.post<{ data: AuthResponse }>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(tap(r => this.store.save(r.data.accessToken, r.data.isGuest)));
  }
  register(email: string, password: string, displayName: string) {
    return this.http.post<{ data: AuthResponse }>(`${environment.apiUrl}/auth/register`, { email, password, displayName })
      .pipe(tap(r => this.store.save(r.data.accessToken, r.data.isGuest)));
  }
  guest() {
    return this.http.post<{ data: AuthResponse }>(`${environment.apiUrl}/auth/guest`, {})
      .pipe(tap(r => this.store.save(r.data.accessToken, r.data.isGuest)));
  }
  logout() { this.store.clear(); }
}
