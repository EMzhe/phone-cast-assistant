export interface SignalMessage {
  type: 'offer' | 'answer' | 'ice-candidate' | 'host-ready' | 'client-joined' | 'error' | 'room-created' | 'room-joined';
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
  message?: string;
  code?: string;
  wsUrl?: string;
  status?: 'waiting' | 'connected' | 'full';
}

export interface RoomState {
  code: string;
  hostId: string | null;
  clientId: string | null;
  createdAt: number;
  status: 'waiting' | 'connected' | 'full';
}

export interface Env {
  ROOM_DO: DurableObjectNamespace;
  CORS_ORIGIN: string;
}
