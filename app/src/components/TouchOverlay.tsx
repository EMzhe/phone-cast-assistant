import React, { useRef, useCallback } from 'react';
import { View, GestureResponderEvent, StyleSheet } from 'react-native';
import { TouchEvent } from '../utils/types';

interface Props {
  onSendTouch: (event: TouchEvent) => void;
  viewWidth: number;
  viewHeight: number;
}

export function TouchOverlay({ onSendTouch, viewWidth, viewHeight }: Props) {
  const lastTouch = useRef<{ x: number; y: number } | null>(null);

  const normalize = useCallback(
    (pageX: number, pageY: number) => ({
      x: Math.max(0, Math.min(1, pageX / viewWidth)),
      y: Math.max(0, Math.min(1, pageY / viewHeight)),
    }),
    [viewWidth, viewHeight]
  );

  const onTouchStart = useCallback(
    (e: GestureResponderEvent) => {
      const { pageX, pageY } = e.nativeEvent;
      const pos = normalize(pageX, pageY);
      lastTouch.current = pos;
      onSendTouch({ type: 'down', ...pos, timestamp: Date.now() });
    },
    [normalize, onSendTouch]
  );

  const onTouchMove = useCallback(
    (e: GestureResponderEvent) => {
      const { pageX, pageY } = e.nativeEvent;
      const pos = normalize(pageX, pageY);
      onSendTouch({ type: 'move', ...pos, timestamp: Date.now() });
      lastTouch.current = pos;
    },
    [normalize, onSendTouch]
  );

  const onTouchEnd = useCallback(
    (e: GestureResponderEvent) => {
      const { pageX, pageY } = e.nativeEvent;
      const pos = normalize(pageX, pageY);
      onSendTouch({ type: 'up', ...pos, timestamp: Date.now() });
      lastTouch.current = null;
    },
    [normalize, onSendTouch]
  );

  return (
    <View
      style={styles.overlay}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    />
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
});
