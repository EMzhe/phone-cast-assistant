import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions, Alert } from 'react-native';
import { QRCodeScanner } from '../components/QRCodeScanner';
import { RemoteScreen } from '../components/RemoteScreen';
import { TouchOverlay } from '../components/TouchOverlay';
import { useSignaling } from '../hooks/useSignaling';
import { useWebRTC } from '../hooks/useWebRTC';
import { COLORS } from '../utils/constants';
import { TouchEvent } from '../utils/types';

export function ClientScreen({ navigation }: any) {
  const { connected, wsUrl, error, connectAs, disconnect } = useSignaling();
  const { remoteStream, sendTouchEvent } = useWebRTC('client');
  const [joining, setJoining] = useState(false);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => {
      sub.remove();
      disconnect();
    };
  }, []);

  const handleCodeScanned = useCallback(async (code: string) => {
    setJoining(true);
    try {
      const serverUrl = (await import('../utils/constants')).SIGNALING_SERVER_URL;
      const res = await fetch(`${serverUrl}/api/rooms/${code}`);
      if (!res.ok) {
        Alert.alert('房间不存在', '请检查房间码');
        setJoining(false);
        return;
      }
      const data = await res.json();
      const wsProtocol = serverUrl.startsWith('https') ? 'wss:' : 'ws:';
      const wsHost = serverUrl.replace('https://', '').replace('http://', '');
      const url = `${wsProtocol}//${wsHost}/ws/rooms/${code}`;
      await connectAs(url, 'client');
    } catch (err) {
      Alert.alert('连接失败', '请检查网络和房间码');
    }
    setJoining(false);
  }, [connectAs]);

  const handleTouch = useCallback((event: TouchEvent) => {
    sendTouchEvent(event);
  }, [sendTouchEvent]);

  if (!connected) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>连接远程手机</Text>
        {joining ? (
          <Text style={styles.statusText}>正在连接...</Text>
        ) : (
          <QRCodeScanner onCodeScanned={handleCodeScanned} />
        )}
        {error && <Text style={styles.error}>{error}</Text>}
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <RemoteScreen stream={remoteStream} />
      {remoteStream && (
        <TouchOverlay
          onSendTouch={handleTouch}
          viewWidth={dimensions.width}
          viewHeight={dimensions.height}
        />
      )}
      {!remoteStream && (
        <View style={styles.waitingOverlay}>
          <Text style={styles.waitingText}>等待屏幕画面...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 24, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: COLORS.text, marginBottom: 32 },
  statusText: { fontSize: 16, color: COLORS.textSecondary, marginTop: 24 },
  error: { fontSize: 14, color: COLORS.error, marginTop: 16 },
  screen: { flex: 1, backgroundColor: '#000' },
  waitingOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  waitingText: { fontSize: 16, color: COLORS.textSecondary },
});
