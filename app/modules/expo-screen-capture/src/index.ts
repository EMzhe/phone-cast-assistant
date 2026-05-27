import { NativeModules, Platform } from 'react-native';

const { ScreenCaptureModule } = NativeModules;

export default {
  async requestPermission(): Promise<boolean> {
    if (Platform.OS !== 'android' || !ScreenCaptureModule) return false;
    return ScreenCaptureModule.requestPermission();
  },
  async startCapture(width: number, height: number, fps: number): Promise<boolean> {
    if (!ScreenCaptureModule) return false;
    return ScreenCaptureModule.startCapture(width, height, fps);
  },
  async stopCapture(): Promise<boolean> {
    if (!ScreenCaptureModule) return false;
    return ScreenCaptureModule.stopCapture();
  },
  async isCapturing(): Promise<boolean> {
    if (!ScreenCaptureModule) return false;
    return ScreenCaptureModule.isCapturing();
  },
};
