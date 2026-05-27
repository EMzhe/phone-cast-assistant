import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import { COLORS } from '../utils/constants';

interface Props {
  onCodeScanned: (code: string) => void;
}

export function QRCodeScanner({ onCodeScanned }: Props) {
  const [code, setCode] = useState('');

  const handleSubmit = () => {
    const normalized = code.toUpperCase().trim();
    if (normalized.length !== 4) {
      Alert.alert('错误', '请输入4位房间码');
      return;
    }
    onCodeScanned(normalized);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>输入房间码</Text>
      <TextInput
        style={styles.input}
        value={code}
        onChangeText={(t) => setCode(t.toUpperCase())}
        maxLength={4}
        placeholder="ABCD"
        placeholderTextColor={COLORS.textSecondary}
        autoCapitalize="characters"
        autoFocus
      />
      <TouchableOpacity
        style={[styles.button, code.length === 4 ? styles.buttonActive : styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={code.length !== 4}
      >
        <Text style={styles.buttonText}>加入房间</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  input: {
    width: 200,
    height: 56,
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 12,
    fontFamily: 'monospace',
  },
  button: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  buttonActive: {
    backgroundColor: COLORS.primary,
  },
  buttonDisabled: {
    backgroundColor: COLORS.border,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
