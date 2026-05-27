import { WEBRTC_CONFIG } from '../utils/constants';
import { signalingService } from './signalingService';
import { TouchEvent } from '../utils/types';

type StreamCallback = (stream: MediaStream) => void;
type DataChannelCallback = (event: TouchEvent) => void;

export class WebRTCService {
  private pc: RTCPeerConnection | null = null;
  private dataChannel: RTCDataChannel | null = null;
  private onRemoteStream: StreamCallback | null = null;
  private onTouchEvent: DataChannelCallback | null = null;

  setRemoteStreamCallback(cb: StreamCallback) {
    this.onRemoteStream = cb;
  }

  setTouchEventCallback(cb: DataChannelCallback) {
    this.onTouchEvent = cb;
  }

  async createPeerConnection(role: 'host' | 'client'): Promise<void> {
    this.pc = new RTCPeerConnection(WEBRTC_CONFIG);

    this.pc.onicecandidate = (event) => {
      if (event.candidate) {
        signalingService.send({ type: 'ice-candidate', candidate: event.candidate.toJSON() });
      }
    };

    this.pc.ontrack = (event) => {
      if (event.streams[0] && this.onRemoteStream) {
        this.onRemoteStream(event.streams[0]);
      }
    };

    if (role === 'client') {
      this.dataChannel = this.pc.createDataChannel('touch');
      this.setupDataChannel();
    } else {
      this.pc.ondatachannel = (event) => {
        this.dataChannel = event.channel;
        this.setupDataChannel();
      };
    }
  }

  private setupDataChannel() {
    if (!this.dataChannel) return;
    this.dataChannel.onmessage = (event) => {
      try {
        const touchEvent: TouchEvent = JSON.parse(event.data);
        this.onTouchEvent?.(touchEvent);
      } catch {}
    };
  }

  addLocalStream(stream: MediaStream): void {
    if (!this.pc) return;
    stream.getTracks().forEach((track) => {
      this.pc!.addTrack(track, stream);
    });
  }

  async createOffer(): Promise<RTCSessionDescriptionInit> {
    if (!this.pc) throw new Error('PeerConnection not initialized');
    const offer = await this.pc.createOffer();
    await this.pc.setLocalDescription(offer);
    signalingService.send({ type: 'offer', sdp: offer });
    return offer;
  }

  async createAnswer(): Promise<RTCSessionDescriptionInit> {
    if (!this.pc) throw new Error('PeerConnection not initialized');
    const answer = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answer);
    signalingService.send({ type: 'answer', sdp: answer });
    return answer;
  }

  async handleOffer(sdp: RTCSessionDescriptionInit): Promise<void> {
    if (!this.pc) throw new Error('PeerConnection not initialized');
    await this.pc.setRemoteDescription(new RTCSessionDescription(sdp));
  }

  async handleAnswer(sdp: RTCSessionDescriptionInit): Promise<void> {
    if (!this.pc) throw new Error('PeerConnection not initialized');
    await this.pc.setRemoteDescription(new RTCSessionDescription(sdp));
  }

  async addIceCandidate(candidate: RTCIceCandidateInit): Promise<void> {
    if (!this.pc) return;
    await this.pc.addIceCandidate(new RTCIceCandidate(candidate));
  }

  sendTouchEvent(event: TouchEvent): void {
    if (this.dataChannel?.readyState === 'open') {
      this.dataChannel.send(JSON.stringify(event));
    }
  }

  getRemoteStream(): MediaStream | null {
    if (!this.pc) return null;
    const receivers = this.pc.getReceivers();
    const stream = new MediaStream();
    receivers.forEach((r) => { if (r.track) stream.addTrack(r.track); });
    return stream.getTracks().length > 0 ? stream : null;
  }

  destroy(): void {
    this.dataChannel?.close();
    this.pc?.close();
    this.pc = null;
    this.dataChannel = null;
  }
}

export const webRTCService = new WebRTCService();
