import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { COLORS } from '../utils/constants';

interface Props {
  value: string;
  size?: number;
}

export function QRCodeGenerator({ value, size = 200 }: Props) {
  return (
    <View style={styles.container}>
      <QRCode
        value={value}
        size={size}
        backgroundColor={COLORS.surface}
        color={COLORS.text}
      />
      <Text style={styles.code}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  code: {
    marginTop: 16,
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: 8,
    color: COLORS.primary,
    fontFamily: 'monospace',
  },
});
