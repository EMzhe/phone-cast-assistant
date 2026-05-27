import { NativeModules, NativeEventEmitter, Platform } from 'react-native';
import { CAPTURE_CONFIG } from '../utils/constants';

interface ScreenCaptureModuleType {
  requestPermission(): Promise<boolean>;
  startCapture(width: number, height: number, fps: number): Promise<boolean>;
  stopCapture(): Promise<boolean>;
  isCapturing(): Promise<boolean>;
}

const { ScreenCaptureModule } = NativeModules;
const screenCaptureNative: ScreenCaptureModuleType | undefined = ScreenCaptureModule;

export const ScreenCapture = {
  async requestPermission(): Promise<boolean> {
    if (Platform.OS !== 'android' || !screenCaptureNative) {
      console.warn('Screen capture only available on Android');
      return false;
    }
    return screenCaptureNative.requestPermission();
  },

  async startCapture(config = CAPTURE_CONFIG): Promise<boolean> {
    if (!screenCaptureNative) return false;
    return screenCaptureNative.startCapture(config.width, config.height, config.fps);
  },

  async stopCapture(): Promise<boolean> {
    if (!screenCaptureNative) return false;
    return screenCaptureNative.stopCapture();
  },

  async isCapturing(): Promise<boolean> {
    if (!screenCaptureNative) return false;
    return screenCaptureNative.isCapturing();
  },

  getEventEmitter(): NativeEventEmitter | null {
    if (!ScreenCaptureModule) return null;
    return new NativeEventEmitter(ScreenCaptureModule);
  },
};
