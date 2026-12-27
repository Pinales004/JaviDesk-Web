import { inject, Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { environment } from '../../../environments/environment';
import { AuthStore } from '../auth/auth-store';

@Injectable({ providedIn: 'root' })
export class Signalr {
  private readonly auth = inject(AuthStore);
  private connection: signalR.HubConnection | null = null;

  async connect(sessionId: string, onSignal: (type: string, payload: string) => void) {
    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(environment.hubUrl, { accessTokenFactory: () => this.auth.token() ?? '' })
      .withAutomaticReconnect()
      .build();
    this.connection.on('SignalReceived', onSignal);
    await this.connection.start();
    await this.connection.invoke('JoinSession', sessionId);
  }
  sendSignal(sessionId: string, type: string, payload: string) {
    return this.connection?.invoke('SendSignal', sessionId, type, payload);
  }
  async disconnect() { await this.connection?.stop(); this.connection = null; }
}
