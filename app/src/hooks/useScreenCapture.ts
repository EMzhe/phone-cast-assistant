import { useState, useCallback, useEffect } from 'react';
import { ScreenCapture } from '../services/screenCapture';

export function useScreenCapture() {
  const [isCapturing, setIsCapturing] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    ScreenCapture.isCapturing().then(setIsCapturing);
  }, []);

  const requestPermission = useCallback(async () => {
    const granted = await ScreenCapture.requestPermission();
    setHasPermission(granted);
    return granted;
  }, []);

  const startCapture = useCallback(async () => {
    const granted = hasPermission || await requestPermission();
    if (!granted) return false;
    const started = await ScreenCapture.startCapture();
    setIsCapturing(started);
    return started;
  }, [hasPermission, requestPermission]);

  const stopCapture = useCallback(async () => {
    const stopped = await ScreenCapture.stopCapture();
    setIsCapturing(!stopped);
    return stopped;
  }, []);

  return { isCapturing, hasPermission, requestPermission, startCapture, stopCapture };
}
