import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { Tabs } from 'expo-router';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { SymbolView } from 'expo-symbols';

function NativeTabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'bookmark', selected: 'bookmark.fill' }}
        />
        <NativeTabs.Trigger.Label>Want</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="practiced">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'leaf', selected: 'leaf.fill' }}
        />
        <NativeTabs.Trigger.Label>Practiced</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="mastered">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'checkmark.seal', selected: 'checkmark.seal.fill' }}
        />
        <NativeTabs.Trigger.Label>Mastered</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="reviving">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'arrow.clockwise', selected: 'arrow.clockwise' }}
        />
        <NativeTabs.Trigger.Label>Reviving</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function ClassicTabLayout() {
  const colors = useColors();
  const isIOS = Platform.OS === 'ios';
  const isWeb = Platform.OS === 'web';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        headerShown: false,
        tabBarLabelStyle: {
          fontFamily: 'Inter_600SemiBold',
          fontSize: 11,
        },
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: isIOS ? 'transparent' : colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          elevation: 0,
          ...(isWeb ? { height: 84 } : {}),
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={90}
              tint="light"
              style={StyleSheet.absoluteFill}
            />
          ) : (
            <View
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: colors.card },
              ]}
            />
          ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Want',
          tabBarAccessibilityLabel: 'Want to Practice',
          tabBarIcon: ({ focused }) => {
            const iconColor = focused ? colors.primary : colors.mutedForeground;
            return isIOS ? (
              <SymbolView
                name={focused ? 'bookmark.fill' : 'bookmark'}
                tintColor={iconColor}
                size={22}
              />
            ) : (
              <Feather name="bookmark" size={20} color={iconColor} />
            );
          },
        }}
      />
      <Tabs.Screen
        name="practiced"
        options={{
          title: 'Practiced',
          tabBarIcon: ({ focused }) => {
            const iconColor = focused ? colors.primary : colors.mutedForeground;
            return isIOS ? (
              <SymbolView
                name={focused ? 'leaf.fill' : 'leaf'}
                tintColor={iconColor}
                size={22}
              />
            ) : (
              <Feather name="repeat" size={20} color={iconColor} />
            );
          },
        }}
      />
      <Tabs.Screen
        name="mastered"
        options={{
          title: 'Mastered',
          tabBarIcon: ({ focused }) => {
            const iconColor = focused ? colors.primary : colors.mutedForeground;
            return isIOS ? (
              <SymbolView
                name={focused ? 'checkmark.seal.fill' : 'checkmark.seal'}
                tintColor={iconColor}
                size={22}
              />
            ) : (
              <Feather name="award" size={20} color={iconColor} />
            );
          },
        }}
      />
      <Tabs.Screen
        name="reviving"
        options={{
          title: 'Reviving',
          tabBarIcon: ({ focused }) => {
            const iconColor = focused ? colors.primary : colors.mutedForeground;
            return isIOS ? (
              <SymbolView
                name="arrow.clockwise"
                tintColor={iconColor}
                size={22}
              />
            ) : (
              <Feather name="refresh-cw" size={20} color={iconColor} />
            );
          },
        }}
      />
    </Tabs>
  );
}

export default function TabLayout() {
  if (isLiquidGlassAvailable()) {
    return <NativeTabLayout />;
  }
  return <ClassicTabLayout />;
}
