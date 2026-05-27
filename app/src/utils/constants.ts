export const SIGNALING_SERVER_URL = 'https://phone-cast-signaling.YOUR_SUBDOMAIN.workers.dev';

export const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

export const WEBRTC_CONFIG: RTCConfiguration = {
  iceServers: ICE_SERVERS,
  iceCandidatePoolSize: 2,
};

export const CAPTURE_CONFIG = {
  width: 1280,
  height: 720,
  fps: 30,
};

export const COLORS = {
  bg: '#0D1117',
  surface: '#161B22',
  border: '#30363D',
  primary: '#58A6FF',
  success: '#3FB950',
  error: '#F85149',
  text: '#E6EDF3',
  textSecondary: '#8B949E',
};
