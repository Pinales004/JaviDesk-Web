import '@angular/compiler';
import { Injector, runInInjectionContext } from '@angular/core';
import { HttpBackend, HttpRequest, HttpResponse } from '@angular/common/http';
import { firstValueFrom, of, Subject, throwError } from 'rxjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AuthStore } from '../src/app/core/auth/auth-store';
import { authInterceptor } from '../src/app/core/http/auth-interceptor';
import { environment } from '../src/environments/environment';

function fixture() {
  const memory = new Map<string, string>();
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      setItem: memory.set.bind(memory),
      getItem: memory.get.bind(memory),
      removeItem: memory.delete.bind(memory),
    },
  });
  const calls: HttpRequest<unknown>[] = [];
  const responses: Subject<HttpResponse<unknown>>[] = [];
  const backend = {
    handle(request: HttpRequest<unknown>) {
      calls.push(request);
      const response = new Subject<HttpResponse<unknown>>();
      responses.push(response);
      return response;
    },
  };
  const injector = Injector.create({
    providers: [
      { provide: HttpBackend, useValue: backend },
      { provide: AuthStore, useFactory: () => new AuthStore() },
    ],
  });
  const store = injector.get(AuthStore);
  const auth = {
    accessToken: 'old',
    refreshToken: 'first',
    refreshTokenExpiresUtc: null,
    expiresInMinutes: 60,
    maxDevices: 2,
    isGuest: false,
  };
  store.save(auth);
  const rotate = () =>
    responses[0].next(
      new HttpResponse({ body: { data: { ...auth, accessToken: 'new', refreshToken: 'second' } } }),
    );
  return { store, calls, responses, injector, rotate, auth };
}

test('El invitado caducado se descarta sin solicitar renovación', () => {
  const { store, auth, calls } = fixture();
  store.save({ ...auth, isGuest: true, expiresInMinutes: 0 });
  assert.equal(store.hasSession(), false);
  assert.equal(store.token(), null);
  assert.equal(calls.length, 0);
});

test('Un 401 tardío aprovecha la rotación sin cruzar cuentas', async () => {
  const { store, auth, injector, calls, rotate } = fixture();
  const delayed = () => {
    const response = new Subject<HttpResponse<unknown>>();
    const request = new HttpRequest('GET', environment.apiUrl + '/devices');
    const result = runInInjectionContext(injector, () =>
      firstValueFrom(authInterceptor(request, (req) =>
        req.headers.get('Authorization') === 'Bearer new'
          ? of(new HttpResponse({ status: 200 }))
          : response,
      )),
    );
    return { response, result };
  };
  const first = delayed();
  const second = delayed();
  const renewal = firstValueFrom(store.renew());
  rotate();
  await renewal;
  first.response.error({ status: 401 });
  await first.result;
  store.save({ ...auth, accessToken: 'new' });
  second.response.error({ status: 401 });
  await assert.rejects(second.result);
  assert.equal(calls.length, 1);
});

test('Dos consumidores comparten la renovación y la salida usa el token nuevo', async () => {
  const { store, calls, rotate, responses } = fixture();
  const a = firstValueFrom(store.renew()),
    b = firstValueFrom(store.renew());
  assert.equal(calls.length, 1);
  rotate();
  assert.deepEqual(await Promise.all([a, b]), ['new', 'new']);
  const closed = store.logout();
  assert.deepEqual(calls[1].body, { refreshToken: 'second' });
  responses[1].next(new HttpResponse({ status: 204 }));
  await closed;
  assert.equal(store.token(), null);
});

test('Una respuesta tardía no restaura la sesión después de salir', async () => {
  const { store, rotate, responses } = fixture();
  const renewal = firstValueFrom(store.renew());
  const closed = store.logout();
  rotate();
  await assert.rejects(renewal, /sustituida/);
  responses[1].next(new HttpResponse({ status: 204 }));
  await closed;
  assert.equal(store.token(), null);
});

test('El interceptor evita filtrar credenciales y reintenta una sola vez', async () => {
  const { injector, calls, rotate } = fixture();
  const headers: (string | null)[] = [];
  const send = (url: string) =>
    runInInjectionContext(injector, () =>
      firstValueFrom(
        authInterceptor(new HttpRequest('GET', url), (req) => {
          headers.push(req.headers.get('Authorization'));
          return req.url.endsWith('/devices')
            ? throwError(() => ({ status: 401 }))
            : of(new HttpResponse({ status: 200 }));
        }),
      ),
    );
  await send('https://example.invalid/resource');
  await send(environment.apiUrl + '/auth/login');
  const result = send(environment.apiUrl + '/devices');
  rotate();
  await assert.rejects(result);
  assert.deepEqual(headers, [null, null, 'Bearer old', 'Bearer new']);
  assert.equal(calls.length, 1);
});
