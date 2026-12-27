import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthStore, AuthResponse } from '../../core/auth/auth-store';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly store = inject(AuthStore);

  login(email: string, password: string) {
    return this.http
      .post<{ data: AuthResponse }>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(tap((r) => this.store.save(r.data)));
  }
  register(email: string, password: string, displayName: string) {
    return this.http
      .post<{
        data: AuthResponse;
      }>(`${environment.apiUrl}/auth/register`, { email, password, displayName })
      .pipe(tap((r) => this.store.save(r.data)));
  }
  guest() {
    return this.http
      .post<{ data: AuthResponse }>(`${environment.apiUrl}/auth/guest`, {})
      .pipe(tap((r) => this.store.save(r.data)));
  }
  forgot(email: string) {
    return this.http.post(`${environment.apiUrl}/auth/forgot-password`, { email });
  }
  reset(email: string, token: string, newPassword: string) {
    return this.http.post(`${environment.apiUrl}/auth/reset-password`, { email, token, newPassword });
  }
  change(currentPassword: string, newPassword: string) {
    return this.http.post(`${environment.apiUrl}/auth/change-password`, {
      currentPassword,
      newPassword,
    });
  }
  logout() {
    void this.store.logout();
  }
}
