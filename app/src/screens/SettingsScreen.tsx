import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { TouchControl } from '../services/touchControl';
import { COLORS } from '../utils/constants';

export function SettingsScreen() {
  const [accessibilityEnabled, setAccessibilityEnabled] = useState(false);

  useEffect(() => {
    TouchControl.isAccessibilityEnabled().then(setAccessibilityEnabled);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>设置</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>无障碍服务</Text>
        <Text style={styles.desc}>
          需要启用无障碍服务才能在被控端注入触摸操作。
        </Text>
        <View style={styles.row}>
          <Text style={styles.label}>状态</Text>
          <Text style={[styles.value, accessibilityEnabled ? styles.enabled : styles.disabled]}>
            {accessibilityEnabled ? '已启用' : '未启用'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.button}
          onPress={() => TouchControl.openAccessibilitySettings()}
        >
          <Text style={styles.buttonText}>打开无障碍设置</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>关于</Text>
        <Text style={styles.desc}>投屏助手 v1.0.0</Text>
        <Text style={styles.desc}>通过 WebRTC 实现低延迟屏幕镜像与远程控制</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 24 },
  title: { fontSize: 24, fontWeight: '700', color: COLORS.text, marginBottom: 24 },
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  desc: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 8, lineHeight: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 8 },
  label: { fontSize: 14, color: COLORS.text },
  value: { fontSize: 14, fontWeight: '600' },
  enabled: { color: COLORS.success },
  disabled: { color: COLORS.error },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 8,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});
