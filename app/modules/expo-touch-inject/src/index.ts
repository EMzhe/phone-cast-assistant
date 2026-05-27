import { NativeModules, Platform } from 'react-native';

const { TouchInjectModule } = NativeModules;

export default {
  async isAccessibilityEnabled(): Promise<boolean> {
    if (Platform.OS !== 'android' || !TouchInjectModule) return false;
    return TouchInjectModule.isAccessibilityEnabled();
  },
  openAccessibilitySettings(): void {
    if (Platform.OS !== 'android' || !TouchInjectModule) return;
    TouchInjectModule.openAccessibilitySettings();
  },
  async dispatchTap(x: number, y: number): Promise<boolean> {
    if (!TouchInjectModule) return false;
    return TouchInjectModule.dispatchTap(x, y);
  },
  async dispatchSwipe(x1: number, y1: number, x2: number, y2: number, durationMs: number): Promise<boolean> {
    if (!TouchInjectModule) return false;
    return TouchInjectModule.dispatchSwipe(x1, y1, x2, y2, durationMs);
  },
};
