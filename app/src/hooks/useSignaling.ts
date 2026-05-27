import { useEffect, useRef, useState, useCallback } from 'react';
import { signalingService, SignalingService } from '../services/signalingService';
import { SignalMessage } from '../utils/types';

export function useSignaling() {
  const [connected, setConnected] = useState(false);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [wsUrl, setWsUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const createRoom = useCallback(async () => {
    try {
      setError(null);
      const { code, wsUrl: url } = await signalingService.createRoom();
      setRoomCode(code);
      setWsUrl(url);
      return { code, wsUrl: url };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create room';
      setError(msg);
      throw err;
    }
  }, []);

  const connectAs = useCallback(async (url: string, role: 'host' | 'client') => {
    try {
      setError(null);
      await signalingService.connect(url, role);
      setConnected(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Connection failed';
      setError(msg);
      throw err;
    }
  }, []);

  const disconnect = useCallback(() => {
    signalingService.disconnect();
    setConnected(false);
    setRoomCode(null);
    setWsUrl(null);
  }, []);

  return { connected, roomCode, wsUrl, error, createRoom, connectAs, disconnect, signalingService };
}
