import { Ionicons } from '@expo/vector-icons';
import React, { useRef } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';

const TEXT_DARK = '#1A1A2E';

export default function PatientCard({ name, doctor, waitTime, avatar, onPress }) {
  const anim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.timing(anim, { toValue: 0.98, duration: 120, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.timing(anim, { toValue: 1, duration: 120, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={[styles.card, { transform: [{ scale: anim }] }]}>
      <Pressable onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut} style={styles.row}>
        <View style={styles.avatarWrap}>
          <Image
            source={{ uri: avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=256&h=256&fit=crop' }}
            style={styles.avatar}
          />
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.meta}>{doctor} - {waitTime}</Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color="#94A3B8" />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
  },
  avatarWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: TEXT_DARK,
    marginBottom: 2,
  },
  meta: {
    color: '#64748B',
  },
});


