import { SignalMessage } from '../utils/types';
import { SIGNALING_SERVER_URL } from '../utils/constants';

type MessageHandler = (msg: SignalMessage) => void;

export class SignalingService {
  private ws: WebSocket | null = null;
  private handlers: MessageHandler[] = [];
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  async createRoom(): Promise<{ code: string; wsUrl: string }> {
    const res = await fetch(`${SIGNALING_SERVER_URL}/api/rooms`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to create room');
    return res.json();
  }

  async getRoomStatus(code: string): Promise<{ status: string }> {
    const res = await fetch(`${SIGNALING_SERVER_URL}/api/rooms/${code}`);
    if (!res.ok) throw new Error('Room not found');
    return res.json();
  }

  connect(wsUrl: string, role: 'host' | 'client'): Promise<void> {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(wsUrl);
      this.ws.onopen = () => {
        this.reconnectAttempts = 0;
        this.send({ type: 'register', role, id: `${role}-${Date.now()}` });
        resolve();
      };
      this.ws.onmessage = (event) => {
        try {
          const msg: SignalMessage = JSON.parse(event.data);
          this.handlers.forEach((h) => h(msg));
        } catch {}
      };
      this.ws.onerror = () => reject(new Error('WebSocket error'));
      this.ws.onclose = () => {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          setTimeout(() => {
            this.connect(wsUrl, role).catch(() => {});
          }, 1000 * this.reconnectAttempts);
        }
      };
    });
  }

  send(msg: SignalMessage): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  onMessage(handler: MessageHandler): () => void {
    this.handlers.push(handler);
    return () => {
      this.handlers = this.handlers.filter((h) => h !== handler);
    };
  }

  disconnect(): void {
    this.ws?.close();
    this.ws = null;
    this.handlers = [];
  }
}

export const signalingService = new SignalingService();
