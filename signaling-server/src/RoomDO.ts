const ROOM_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const CODE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function generateCode(): string {
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
}

interface RoomStorage {
  code: string;
  hostId: string | null;
  clientId: string | null;
  createdAt: number;
}

export class RoomDO {
  private state: DurableObjectState;
  private hostSocket: WebSocket | null = null;
  private clientSocket: WebSocket | null = null;
  private roomData: RoomStorage | null = null;
  private alarmId: ReturnType<typeof setTimeout> | null = null;

  constructor(state: DurableObjectState, _env: unknown) {
    this.state = state;
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/ws') {
      if (request.headers.get('Upgrade') !== 'websocket') {
        return new Response('Expected WebSocket upgrade', { status: 400 });
      }
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      await this.handleWebSocket(server);
      return new Response(null, { status: 101, webSocket: client });
    }

    if (url.pathname === '/status' && request.method === 'GET') {
      await this.loadRoom();
      if (!this.roomData) {
        return Response.json({ status: 'not-found' });
      }
      const now = Date.now();
      if (now - this.roomData.createdAt > ROOM_EXPIRY_MS) {
        await this.state.storage.deleteAll();
        return Response.json({ status: 'expired' });
      }
      let status: string = 'waiting';
      if (this.roomData.hostId && this.roomData.clientId) status = 'full';
      else if (this.roomData.hostId) status = 'waiting';
      return Response.json({ status, code: this.roomData.code });
    }

    if (url.pathname === '/create' && request.method === 'POST') {
      const code = generateCode();
      this.roomData = {
        code,
        hostId: null,
        clientId: null,
        createdAt: Date.now(),
      };
      await this.state.storage.put('room', this.roomData);
      this.scheduleCleanup();
      return Response.json({ code, status: 'waiting' });
    }

    return new Response('Not found', { status: 404 });
  }

  private async loadRoom() {
    if (!this.roomData) {
      this.roomData = await this.state.storage.get<RoomStorage>('room');
    }
  }

  private scheduleCleanup() {
    if (this.alarmId) clearTimeout(this.alarmId);
    this.alarmId = setTimeout(async () => {
      try {
        await this.state.storage.deleteAll();
        this.hostSocket?.close(1000, 'Room expired');
        this.clientSocket?.close(1000, 'Room expired');
      } catch {}
    }, ROOM_EXPIRY_MS);
  }

  private async handleWebSocket(ws: WebSocket) {
    await this.loadRoom();
    if (!this.roomData) {
      ws.send(JSON.stringify({ type: 'error', message: 'Room not found' }));
      ws.close(4001, 'Room not found');
      return;
    }

    const url = new URL('http://localhost');
    let role: 'host' | 'client' | null = null;

    ws.accept();

    ws.addEventListener('message', async (event) => {
      try {
        const data = JSON.parse(event.data as string);

        if (data.type === 'register') {
          role = data.role;
          if (role === 'host') {
            if (this.hostSocket) {
              ws.send(JSON.stringify({ type: 'error', message: 'Host already connected' }));
              ws.close(4003, 'Host already connected');
              return;
            }
            this.hostSocket = ws;
            this.roomData!.hostId = data.id || 'host';
            await this.state.storage.put('room', this.roomData);
            ws.send(JSON.stringify({ type: 'host-ready', code: this.roomData!.code }));
            if (this.clientSocket) {
              this.clientSocket.send(JSON.stringify({ type: 'host-ready' }));
            }
          } else if (role === 'client') {
            if (this.clientSocket) {
              ws.send(JSON.stringify({ type: 'error', message: 'Room is full' }));
              ws.close(4004, 'Room is full');
              return;
            }
            this.clientSocket = ws;
            this.roomData!.clientId = data.id || 'client';
            this.roomData!.status = 'connected';
            await this.state.storage.put('room', this.roomData);
            ws.send(JSON.stringify({ type: 'room-joined', code: this.roomData!.code }));
            if (this.hostSocket) {
              this.hostSocket.send(JSON.stringify({ type: 'client-joined' }));
            }
          }
          return;
        }

        // Relay signaling messages
        if (data.type === 'offer' || data.type === 'answer' || data.type === 'ice-candidate') {
          const target = role === 'host' ? this.clientSocket : this.hostSocket;
          if (target && target.readyState === WebSocket.OPEN) {
            target.send(JSON.stringify(data));
          }
        }
      } catch (err) {
        ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
      }
    });

    ws.addEventListener('close', async () => {
      if (role === 'host') {
        this.hostSocket = null;
        if (this.roomData) this.roomData.hostId = null;
        if (this.clientSocket && this.clientSocket.readyState === WebSocket.OPEN) {
          this.clientSocket.send(JSON.stringify({ type: 'error', message: 'Host disconnected' }));
        }
      } else if (role === 'client') {
        this.clientSocket = null;
        if (this.roomData) {
          this.roomData.clientId = null;
          this.roomData.status = 'waiting';
        }
        if (this.hostSocket && this.hostSocket.readyState === WebSocket.OPEN) {
          this.hostSocket.send(JSON.stringify({ type: 'error', message: 'Client disconnected' }));
        }
      }
      if (this.roomData) {
        await this.state.storage.put('room', this.roomData);
      }
    });
  }
}
