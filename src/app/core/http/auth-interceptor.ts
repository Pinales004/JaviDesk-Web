import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthStore } from '../auth/auth-store';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const base = environment.apiUrl + '/';
  if (!req.url.startsWith(base) || req.headers.has('Authorization')) return next(req);
  const path = req.url.slice(base.length);
  if (path.startsWith('auth/') && !['auth/change-password', 'auth/sharing-session'].includes(path))
    return next(req);
  const store = inject(AuthStore);
  if (!store.hasSession()) return next(req);
  const generation = store.sessionGeneration;
  const send = (token: string) => next(req.clone({ setHeaders: { Authorization: 'Bearer ' + token } }));
  return store.access().pipe(
    switchMap((token) =>
      send(token).pipe(
        catchError((error) => {
          if (error.status !== 401 || generation !== store.sessionGeneration)
            return throwError(() => error);
          if (store.isGuest()) {
            store.clear();
            return throwError(() => error);
          }
          const current = store.token();
          if (current && current !== token) return send(current);
          return store.renew().pipe(switchMap(send));
        }),
      ),
    ),
  );
};
