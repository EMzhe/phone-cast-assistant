import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { COLORS } from '../utils/constants';

export function HomeScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <View style={styles.header}>
        <Text style={styles.title}>投屏助手</Text>
        <Text style={styles.subtitle}>手机远程控制</Text>
      </View>
      <View style={styles.buttons}>
        <TouchableOpacity
          style={[styles.card, styles.hostCard]}
          onPress={() => navigation.navigate('Host')}
        >
          <Text style={styles.cardIcon}>📡</Text>
          <Text style={styles.cardTitle}>分享我的屏幕</Text>
          <Text style={styles.cardDesc}>让别人远程查看并控制你的手机</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.card, styles.clientCard]}
          onPress={() => navigation.navigate('Client')}
        >
          <Text style={styles.cardIcon}>📱</Text>
          <Text style={styles.cardTitle}>远程控制</Text>
          <Text style={styles.cardDesc}>连接并操控另一台手机的屏幕</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        style={styles.settingsBtn}
        onPress={() => navigation.navigate('Settings')}
      >
        <Text style={styles.settingsText}>设置</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 48 },
  title: { fontSize: 36, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 16, color: COLORS.textSecondary, marginTop: 8 },
  buttons: { gap: 16 },
  card: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  hostCard: { backgroundColor: '#0D1F3C' },
  clientCard: { backgroundColor: '#0D2818' },
  cardIcon: { fontSize: 32, marginBottom: 8 },
  cardTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  cardDesc: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  settingsBtn: { marginTop: 32, alignItems: 'center' },
  settingsText: { fontSize: 14, color: COLORS.textSecondary },
});
