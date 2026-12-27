import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface Device { id: string; name: string; isOnline: boolean; lastSeenAt: string | null; operatingSystem: string | null; permission: number; }

@Injectable({ providedIn: 'root' })
export class DevicesApi {
  private readonly http = inject(HttpClient);
  list() { return this.http.get<{ data: Device[] }>(`${environment.apiUrl}/devices`); }
  register(name: string, operatingSystem: string, permission: number) {
    return this.http.post<{ data: { device: Device; pairingCode: string } }>(
      `${environment.apiUrl}/devices`, { name, operatingSystem, permission });
  }
}
