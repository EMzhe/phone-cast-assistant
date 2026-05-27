export interface SignalMessage {
  type: 'offer' | 'answer' | 'ice-candidate' | 'host-ready' | 'client-joined' | 'error' | 'room-created' | 'room-joined' | 'register';
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
  message?: string;
  code?: string;
  wsUrl?: string;
  role?: 'host' | 'client';
  id?: string;
}

export interface TouchEvent {
  type: 'tap' | 'swipe' | 'down' | 'move' | 'up';
  x: number;
  y: number;
  endX?: number;
  endY?: number;
  timestamp: number;
}

export type AppRole = 'host' | 'client' | null;
