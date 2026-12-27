import { HttpBackend, HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import {
  catchError,
  finalize,
  firstValueFrom,
  map,
  Observable,
  of,
  shareReplay,
  throwError,
} from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AuthResponse {
  accessToken: string;
  expiresInMinutes: number;
  isGuest: boolean;
  maxDevices: number;
  refreshToken: string | null;
  refreshTokenExpiresUtc: string | null;
}

@Injectable({ providedIn: 'root' })
export class AuthStore {
  // Evita recursión del interceptor durante la propia renovación.
  private readonly http = new HttpClient(inject(HttpBackend));
  readonly token = signal<string | null>(sessionStorage.getItem('javidesk_token'));
  readonly isGuest = signal(sessionStorage.getItem('javidesk_guest') === 'true');
  readonly isLoggedIn = () => !!this.token() && !this.isGuest();
  private refresh = sessionStorage.getItem('javidesk_refresh');
  private renewing?: Observable<string>;
  private generation = 0;
  private expires = Number(sessionStorage.getItem('javidesk_expires'));
  readonly logoutWarning = signal('');

  save(data: AuthResponse) {
    this.clear();
    this.logoutWarning.set('');
    this.commit(data);
  }

  private commit(data: AuthResponse) {
    this.expires = Date.now() + data.expiresInMinutes * 60_000;
    this.refresh = data.isGuest ? null : data.refreshToken;
    sessionStorage.setItem('javidesk_expires', String(this.expires));
    sessionStorage.setItem('javidesk_token', data.accessToken);
    sessionStorage.setItem('javidesk_guest', String(data.isGuest));
    if (this.refresh) sessionStorage.setItem('javidesk_refresh', this.refresh);
    else sessionStorage.removeItem('javidesk_refresh');
    this.token.set(data.accessToken);
    this.isGuest.set(data.isGuest);
  }

  hasSession(): boolean {
    if (this.isGuest() && !(this.expires > Date.now())) this.clear();
    return !!this.token();
  }

  get sessionGeneration() {
    return this.generation;
  }

  access(): Observable<string> {
    if (this.refresh && this.expires <= Date.now() + 30_000) return this.renew();
    return of(this.token() ?? '');
  }

  renew(): Observable<string> {
    if (this.renewing) return this.renewing;
    if (!this.refresh) return throwError(() => new Error('Sesión no renovable'));
    const generation = this.generation;
    this.renewing = this.http
      .post<{
        data: AuthResponse;
      }>(environment.apiUrl + '/auth/refresh', { refreshToken: this.refresh }, { timeout: 15000 })
      .pipe(
        map(({ data }) => {
          if (generation !== this.generation) throw new Error('Sesión sustituida');
          this.commit(data);
          return data.accessToken;
        }),
        catchError((error) => {
          if (generation === this.generation) this.clear();
          return throwError(() => error);
        }),
        finalize(() => {
          if (generation === this.generation) this.renewing = undefined;
        }),
        shareReplay({ bufferSize: 1, refCount: false }),
      );
    return this.renewing;
  }

  async logout() {
    const refreshToken = this.refresh;
    this.clear();
    const generation = this.generation;
    if (!refreshToken) return;
    try {
      await firstValueFrom(
        this.http.post(environment.apiUrl + '/auth/logout', { refreshToken }, { timeout: 10000 }),
      );
    } catch {
      if (generation === this.generation)
        this.logoutWarning.set(
          'Saliste de esta pestaña. No se pudo confirmar el cierre en el servidor.',
        );
    }
  }

  clear() {
    this.generation++;
    this.renewing = undefined;
    this.refresh = null;
    for (const key of ['token', 'guest', 'refresh', 'expires'])
      sessionStorage.removeItem('javidesk_' + key);
    this.token.set(null);
    this.isGuest.set(false);
  }
}
