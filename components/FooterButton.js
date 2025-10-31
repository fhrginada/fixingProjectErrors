import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const ACCENT = '#1E88E5';
const TEXT_DARK = '#1A1A2E';

export default function FooterButton({ icon, label, onPress = null }) {
  const content = (
    <View style={styles.wrap}>
      <View style={styles.iconCircle}>{icon}</View>
      <Text style={styles.label}>{label}</Text>
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={styles.pressable}>
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  pressable: {
    width: '30%',
  },
  wrap: {
    width: '100%',
    alignItems: 'center',
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  label: {
    marginTop: 10,
    color: TEXT_DARK,
    fontWeight: '700',
  },
});


