import { inject, Injectable, signal } from '@angular/core';
import { Signalr } from '../../../core/realtime/signalr';
import { firstValueFrom } from 'rxjs';
import { SessionsApi } from '../sessions-api';

@Injectable()
export class Viewer {
  private readonly channel = inject(Signalr);
  private readonly sessions = inject(SessionsApi);
  private peer?: RTCPeerConnection;
  private attempt?: symbol;
  private disconnectTimer?: ReturnType<typeof setTimeout>;
  readonly stream = signal<MediaStream | null>(null);
  readonly notice = signal('');

  async receive(id: string, sdp: string) {
    if (this.attempt) return;
    const attempt = (this.attempt = Symbol());
    this.notice.set('Negociando vídeo…');
    try {
      const { data: iceServers } = await firstValueFrom(this.sessions.ice(id));
      if (this.attempt !== attempt) return;
      await this.answer(id, sdp, iceServers);
    } catch {
      if (this.attempt !== attempt) return;
      this.close();
      this.notice.set('No se pudo iniciar el vídeo. Solicita otra sesión.');
    }
  }

  private async answer(id: string, sdp: string, iceServers: RTCIceServer[]) {
    const pc = (this.peer = new RTCPeerConnection({ iceServers }));
    pc.ontrack = ({ track }) => {
      if (track.kind !== 'video' || this.peer !== pc) {
        track.stop();
        return;
      }
      track.onunmute = () => {
        if (this.peer !== pc) return;
        this.stream.set(new MediaStream([track]));
        this.notice.set('Recibiendo vídeo · Solo visualización');
      };
      if (!track.muted) track.onunmute(new Event('unmute'));
      track.onended = () => {
        if (this.peer === pc) this.close();
      };
    };
    pc.onconnectionstatechange = () => {
      if (this.peer !== pc) return;
      clearTimeout(this.disconnectTimer);
      const interrupted = () => {
        if (this.peer !== pc) return;
        const receiving = !!this.stream();
        this.close();
        this.notice.set(
          receiving
            ? 'Se interrumpió el vídeo. Solicita otra sesión.'
            : 'El vídeo no pudo conectar entre las dos redes. Puede hacer falta un servidor TURN.',
        );
      };
      if (pc.connectionState === 'failed') interrupted();
      if (pc.connectionState === 'disconnected') this.disconnectTimer = setTimeout(interrupted, 8000);
    };
    try {
      await pc.setRemoteDescription({ type: 'offer', sdp });
      for (const t of pc.getTransceivers()) {
        t.direction = t.receiver.track.kind === 'video' ? 'recvonly' : 'inactive';
      }
      await pc.setLocalDescription(await pc.createAnswer());
      if (pc.iceGatheringState !== 'complete')
        await new Promise<void>((resolve) => {
          const finish = () => {
            clearTimeout(timeout);
            pc.onicegatheringstatechange = null;
            resolve();
          };
          const timeout = setTimeout(finish, 10000);
          pc.onicegatheringstatechange = () => {
            if (pc.iceGatheringState === 'complete') finish();
          };
        });
      if (pc === this.peer) await this.channel.sendSignal(id, 'answer', pc.localDescription!.sdp);
    } catch {
      if (this.peer === pc) {
        this.close();
        this.notice.set('No se pudo establecer el vídeo. Solicita otra sesión.');
      }
    }
  }
  close() {
    this.attempt = undefined;
    clearTimeout(this.disconnectTimer);
    const pc = this.peer;
    this.peer = undefined;
    pc?.close();
    this.stream()
      ?.getTracks()
      .forEach((track) => track.stop());
    this.stream.set(null);
    this.notice.set('');
  }
}
