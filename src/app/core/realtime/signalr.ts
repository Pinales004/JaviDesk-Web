import { firstValueFrom } from 'rxjs';
import { inject, Injectable, signal } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { environment } from '../../../environments/environment';
import { AuthStore } from '../auth/auth-store';

@Injectable({ providedIn: 'root' })
export class Signalr {
  private readonly auth = inject(AuthStore);
  private connection: signalR.HubConnection | null = null;
  readonly status = signal('Sin conexión');
  async connect(
    sessionId: string,
    onSignal: (type: string, payload: string) => void,
    onStatus: (status: number) => void,
    resync: () => void,
    offline: () => void,
  ) {
    const previous = this.connection;
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(environment.hubUrl, {
        withCredentials: false,
        accessTokenFactory: () => firstValueFrom(this.auth.access()),
      })
      .configureLogging(signalR.LogLevel.None)
      .withAutomaticReconnect()
      .build();
    this.connection = connection;
    await previous?.stop();
    if (this.connection !== connection) return;
    const update = (text: string) => {
      if (this.connection === connection) this.status.set(text);
    };
    const join = async () => {
      await connection.invoke('JoinSession', sessionId);
      update('Canal de señalización conectado');
      if (this.connection === connection) resync();
    };
    update('Conectando…');
    connection.on('SignalReceived', (type: string, payload: string) => {
      if (this.connection === connection) onSignal(type, payload);
    });
    connection.on('SessionChanged', (s: { id: string; status: number }) => {
      if (this.connection === connection && s.id === sessionId) onStatus(s.status);
    });
    connection.onreconnecting(() => {
      if (this.connection === connection) offline();
      update('Reconectando…');
    });
    connection.onreconnected(async () => {
      try {
        await join();
      } catch {
        await connection.stop();
        update('Sin conexión en tiempo real');
      }
    });
    connection.onclose(() => {
      if (this.connection === connection) offline();
      update('Sin conexión en tiempo real');
    });
    try {
      await connection.start();
      await join();
    } catch {
      await connection.stop();
      update('Sin conexión en tiempo real');
    }
  }
  sendSignal(sessionId: string, type: string, payload: string) {
    return this.connection?.invoke('SendSignal', sessionId, type, payload);
  }
  async disconnect() {
    const previous = this.connection;
    this.connection = null;
    this.status.set('Sin conexión');
    await previous?.stop();
  }
}
