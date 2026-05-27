import { Env } from './types';

export { RoomDO } from './RoomDO';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function handleOptions(): Response {
  return new Response(null, { headers: CORS_HEADERS });
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // CORS preflight
    if (request.method === 'OPTIONS') {
      return handleOptions();
    }

    try {
      // POST /api/rooms — Create a new room
      if (url.pathname === '/api/rooms' && request.method === 'POST') {
        const code = generateRoomCode();
        const doId = env.ROOM_DO.idFromName(code);
        const stub = env.ROOM_DO.get(doId);

        const res = await stub.fetch(new Request('http://localhost/create', { method: 'POST' }));
        const data = await res.json() as { code: string };

        const wsProtocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = ${wsProtocol}///ws/rooms/;

        return Response.json(
          { code: data.code, wsUrl },
          { headers: CORS_HEADERS }
        );
      }

      // GET /api/rooms/:code — Check room status
      const statusMatch = url.pathname.match(/^\/api\/rooms\/([A-Z]{4})$/);
      if (statusMatch && request.method === 'GET') {
        const code = statusMatch[1];
        const doId = env.ROOM_DO.idFromName(code);
        const stub = env.ROOM_DO.get(doId);
        const res = await stub.fetch(new Request('http://localhost/status'));
        const data = await res.json() as { status: string; code?: string };

        return Response.json(data, { headers: CORS_HEADERS });
      }

      // WebSocket upgrade: /ws/rooms/:code
      const wsMatch = url.pathname.match(/^\/ws\/rooms\/([A-Z]{4})$/);
      if (wsMatch) {
        const code = wsMatch[1];
        const doId = env.ROOM_DO.idFromName(code);
        const stub = env.ROOM_DO.get(doId);
        return stub.fetch(new Request('http://localhost/ws', request));
      }

      return new Response('Not found', { status: 404, headers: CORS_HEADERS });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Internal server error';
      return Response.json(
        { error: message },
        { status: 500, headers: CORS_HEADERS }
      );
    }
  },
};
