import { Tabs } from 'expo-router';
import React from 'react';

import * as HapticTabModule from '@/components/haptic-tab';
import * as IconModule from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

// Extract HapticTab component with fallback
const HapticTab = (HapticTabModule as any).HapticTab || HapticTabModule;

// Extract IconSymbol component, handling potential module resolution issues
// React Native platform-specific files can sometimes export as module objects
const IconSymbol = (IconModule as any).IconSymbol || IconModule;

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: (props) => <HapticTab {...props} />,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}
