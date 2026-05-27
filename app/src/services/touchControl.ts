import { NativeModules, Platform } from 'react-native';

interface TouchInjectModuleType {
  isAccessibilityEnabled(): Promise<boolean>;
  openAccessibilitySettings(): void;
  dispatchTap(x: number, y: number): Promise<boolean>;
  dispatchSwipe(x1: number, y1: number, x2: number, y2: number, durationMs: number): Promise<boolean>;
}

const { TouchInjectModule } = NativeModules;
const touchInjectNative: TouchInjectModuleType | undefined = TouchInjectModule;

export const TouchControl = {
  async isAccessibilityEnabled(): Promise<boolean> {
    if (Platform.OS !== 'android' || !touchInjectNative) return false;
    return touchInjectNative.isAccessibilityEnabled();
  },

  openAccessibilitySettings(): void {
    if (Platform.OS !== 'android' || !touchInjectNative) return;
    touchInjectNative.openAccessibilitySettings();
  },

  async dispatchTap(x: number, y: number): Promise<boolean> {
    if (!touchInjectNative) return false;
    return touchInjectNative.dispatchTap(x, y);
  },

  async dispatchSwipe(x1: number, y1: number, x2: number, y2: number, durationMs = 300): Promise<boolean> {
    if (!touchInjectNative) return false;
    return touchInjectNative.dispatchSwipe(x1, y1, x2, y2, durationMs);
  },
};
