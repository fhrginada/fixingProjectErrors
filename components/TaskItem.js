import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import React, { useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const TEXT_DARK = '#1A1A2E';
const ACCENT = '#1E88E5';

export default function TaskItem({ label, checked: checkedProp = false, onToggle, onDelete, onRename }) {
  const [checked, setChecked] = useState(checkedProp);
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(label);
  const scale = useRef(new Animated.Value(checkedProp ? 1 : 0)).current;

  // Sync internal state with prop changes
  React.useEffect(() => {
    setChecked(checkedProp);
    if (checkedProp) {
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        friction: 6,
        tension: 120,
      }).start();
    } else {
      Animated.spring(scale, {
        toValue: 0,
        useNativeDriver: true,
        friction: 6,
        tension: 120,
      }).start();
    }
  }, [checkedProp, scale]);

  React.useEffect(() => {
    if (!isEditing) {
      setText(label);
    }
  }, [label, isEditing]);

  const toggle = () => {
    const next = !checked;
    setChecked(next);
    Animated.spring(scale, {
      toValue: next ? 1 : 0,
      useNativeDriver: true,
      friction: 6,
      tension: 120,
    }).start();
    onToggle && onToggle(next);
  };

  const checkboxStyle = useMemo(() => ({
    transform: [{ scale: scale.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
  }), [scale]);

  return (
    <View style={styles.row}>
      <Pressable onPress={toggle} style={({ pressed }) => [styles.checkboxBase, pressed && styles.pressed] }>
        <Animated.View style={[styles.checkboxFill, checkboxStyle, { opacity: scale }]}>
          <Ionicons name="checkmark" size={16} color="#fff" />
        </Animated.View>
      </Pressable>

      {isEditing ? (
        <TextInput
          value={text}
          onChangeText={setText}
          style={styles.input}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={() => { setIsEditing(false); onRename && onRename(text.trim()); }}
        />
      ) : (
        <Text style={[styles.label, checked && styles.labelChecked]} numberOfLines={2}>{text}</Text>
      )}

      {isEditing ? (
        <TouchableOpacity onPress={() => { setIsEditing(false); onRename && onRename(text.trim()); }} style={styles.iconBtn}>
          <MaterialIcons name="check" size={18} color="#16a34a" />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity onPress={() => setIsEditing(true)} style={styles.iconBtn}>
          <MaterialIcons name="edit" size={18} color="#64748B" />
        </TouchableOpacity>
      )}
      <TouchableOpacity onPress={onDelete} style={styles.iconBtn}>
        <MaterialIcons name="delete" size={18} color="#EF4444" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  pressed: {
    opacity: 0.75,
  },
  checkboxBase: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxFill: {
    width: 18,
    height: 18,
    borderRadius: 4,
    backgroundColor: ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    flex: 1,
    color: TEXT_DARK,
    fontSize: 16,
    fontWeight: '600',
  },
  labelChecked: {
    color: '#55607a',
    textDecorationLine: 'line-through',
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: TEXT_DARK,
    paddingVertical: 4,
  },
  iconBtn: {
    padding: 8,
  },
});


