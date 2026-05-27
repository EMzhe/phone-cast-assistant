import { useEffect, useRef, useState, useCallback } from 'react';
import { webRTCService } from '../services/webRTCService';
import { signalingService } from '../services/signalingService';
import { TouchEvent } from '../utils/types';

export function useWebRTC(role: 'host' | 'client') {
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [connectionState, setConnectionState] = useState<string>('new');
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    webRTCService.setRemoteStreamCallback((stream) => {
      setRemoteStream(stream);
    });

    webRTCService.createPeerConnection(role);

    const unsub = signalingService.onMessage(async (msg) => {
      try {
        if (msg.type === 'offer' && role === 'client' && msg.sdp) {
          await webRTCService.handleOffer(msg.sdp);
          await webRTCService.createAnswer();
        } else if (msg.type === 'answer' && role === 'host' && msg.sdp) {
          await webRTCService.handleAnswer(msg.sdp);
        } else if (msg.type === 'ice-candidate' && msg.candidate) {
          await webRTCService.addIceCandidate(msg.candidate);
        }
      } catch (err) {
        console.error('WebRTC signaling error:', err);
      }
    });

    return () => {
      unsub();
      webRTCService.destroy();
      initialized.current = false;
    };
  }, [role]);

  const startStreaming = useCallback(async (localStream: MediaStream) => {
    webRTCService.addLocalStream(localStream);
    await webRTCService.createOffer();
  }, []);

  const sendTouchEvent = useCallback((event: TouchEvent) => {
    webRTCService.sendTouchEvent(event);
  }, []);

  return { remoteStream, connectionState, startStreaming, sendTouchEvent };
}
