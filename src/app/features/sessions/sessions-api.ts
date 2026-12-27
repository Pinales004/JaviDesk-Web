import { tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface RemoteSession {
  id: string;
  deviceId: string;
  isGuest: boolean;
  status: number;
  startedAt: string;
  endedAt: string | null;
}

@Injectable({ providedIn: 'root' })
export class SessionsApi {
  private readonly http = inject(HttpClient);
  private created?: Pick<RemoteSession, 'id' | 'status'>;
  takeStatus(id: string) {
    const created = this.created;
    this.created = undefined;
    return created?.id === id ? created.status : 0;
  }
  get(id:string){return this.http.get<{data:RemoteSession}>(environment.apiUrl + "/sessions/" + encodeURIComponent(id));}
  ice(id: string) {
    return this.http.get<{ data: RTCIceServer[] }>(
      `${environment.apiUrl}/sessions/${encodeURIComponent(id)}/ice`,
      { timeout: 10000 },
    );
  }
  create(deviceId: string | null, pairingCode: string | null) {
    return this.http
      .post<{ data: RemoteSession }>(`${environment.apiUrl}/sessions`, { deviceId, pairingCode })
      .pipe(tap(({ data }) => (this.created = { id: data.id, status: data.status })));
  }
  approve(id: string) {
    return this.http.post(`${environment.apiUrl}/sessions/${id}/approve`, {});
  }
  reject(id: string) {
    return this.http.post(`${environment.apiUrl}/sessions/${id}/reject`, {});
  }
  end(id: string) {
    return this.http.post(`${environment.apiUrl}/sessions/${id}/end`, {});
  }
}
