import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { QRCodeGenerator } from '../components/QRCodeGenerator';
import { useSignaling } from '../hooks/useSignaling';
import { useWebRTC } from '../hooks/useWebRTC';
import { useScreenCapture } from '../hooks/useScreenCapture';
import { COLORS } from '../utils/constants';

export function HostScreen({ navigation }: any) {
  const { roomCode, wsUrl, error, createRoom, connectAs, disconnect } = useSignaling();
  const { connectionState, startStreaming } = useWebRTC('host');
  const { isCapturing, startCapture, stopCapture } = useScreenCapture();
  const [status, setStatus] = useState('正在创建房间...');
  const [clientConnected, setClientConnected] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { code, wsUrl: url } = await createRoom();
        await connectAs(url, 'host');
        setStatus('等待客户端连接...');
      } catch (err) {
        Alert.alert('连接失败', error || '请检查网络');
      }
    })();

    return () => {
      stopCapture();
      disconnect();
    };
  }, []);

  useEffect(() => {
    if (clientConnected) {
      (async () => {
        setStatus('正在启动屏幕采集...');
        const captured = await startCapture();
        if (captured) {
          setStatus('屏幕共享中');
        } else {
          Alert.alert('屏幕采集失败', '请授予屏幕录制权限');
        }
      })();
    }
  }, [clientConnected]);

  const handleClientJoined = async () => {
    setClientConnected(true);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>分享屏幕</Text>
      <View style={styles.statusBar}>
        <View style={[styles.dot, isCapturing ? styles.dotActive : styles.dotInactive]} />
        <Text style={styles.statusText}>{status}</Text>
      </View>
      {roomCode ? (
        <View style={styles.qrContainer}>
          <QRCodeGenerator value={roomCode} />
          <Text style={styles.hint}>使用另一台手机扫描二维码或输入房间码</Text>
        </View>
      ) : (
        <ActivityIndicator size="large" color={COLORS.primary} />
      )}
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 24, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  statusBar: { flexDirection: 'row', alignItems: 'center', marginBottom: 32 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  dotActive: { backgroundColor: COLORS.success },
  dotInactive: { backgroundColor: COLORS.textSecondary },
  statusText: { fontSize: 14, color: COLORS.textSecondary },
  qrContainer: { alignItems: 'center' },
  hint: { fontSize: 14, color: COLORS.textSecondary, marginTop: 16, textAlign: 'center' },
  error: { fontSize: 14, color: COLORS.error, marginTop: 16 },
});
