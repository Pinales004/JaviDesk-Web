import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface RemoteSession { id: string; deviceId: string; isGuest: boolean; status: number; startedAt: string; endedAt: string | null; }

@Injectable({ providedIn: 'root' })
export class SessionsApi {
  private readonly http = inject(HttpClient);
  create(deviceId: string | null, pairingCode: string | null) {
    return this.http.post<{ data: RemoteSession }>(`${environment.apiUrl}/sessions`, { deviceId, pairingCode });
  }
  approve(id: string) { return this.http.post(`${environment.apiUrl}/sessions/${id}/approve`, {}); }
  reject(id: string) { return this.http.post(`${environment.apiUrl}/sessions/${id}/reject`, {}); }
  end(id: string) { return this.http.post(`${environment.apiUrl}/sessions/${id}/end`, {}); }
}
