import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useThemeModeOptional } from '@/context/SettingsContext';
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
          sf={{ default: 'checkmark.circle', selected: 'checkmark.circle.fill' }}
        />
        <NativeTabs.Trigger.Label>Daily</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="report">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'calendar', selected: 'calendar' }}
        />
        <NativeTabs.Trigger.Label>Report</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="progress">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'chart.bar', selected: 'chart.bar.fill' }}
        />
        <NativeTabs.Trigger.Label>Progress</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="sunnahs">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'book', selected: 'book.fill' }}
        />
        <NativeTabs.Trigger.Label>Sunnahs</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function ClassicTabLayout() {
  const colors = useColors();
  const themeMode = useThemeModeOptional();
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
              tint={themeMode === 'dark' ? 'dark' : 'light'}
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
          title: 'Daily',
          tabBarAccessibilityLabel: 'Daily Wird Tracker',
          tabBarIcon: ({ focused }) => {
            const iconColor = focused ? colors.primary : colors.mutedForeground;
            return isIOS ? (
              <SymbolView
                name={focused ? 'checkmark.circle.fill' : 'checkmark.circle'}
                tintColor={iconColor}
                size={22}
              />
            ) : (
              <Feather name="check-circle" size={20} color={iconColor} />
            );
          },
        }}
      />
      <Tabs.Screen
        name="report"
        options={{
          title: 'Report',
          tabBarAccessibilityLabel: 'Monthly Report',
          tabBarIcon: ({ focused }) => {
            const iconColor = focused ? colors.primary : colors.mutedForeground;
            return isIOS ? (
              <SymbolView name="calendar" tintColor={iconColor} size={22} />
            ) : (
              <Feather name="calendar" size={20} color={iconColor} />
            );
          },
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          tabBarAccessibilityLabel: 'Wird Progress',
          tabBarIcon: ({ focused }) => {
            const iconColor = focused ? colors.primary : colors.mutedForeground;
            return isIOS ? (
              <SymbolView
                name={focused ? 'chart.bar.fill' : 'chart.bar'}
                tintColor={iconColor}
                size={22}
              />
            ) : (
              <Feather name="bar-chart-2" size={20} color={iconColor} />
            );
          },
        }}
      />
      <Tabs.Screen
        name="sunnahs"
        options={{
          title: 'Sunnahs',
          tabBarAccessibilityLabel: 'All Sunnahs',
          tabBarIcon: ({ focused }) => {
            const iconColor = focused ? colors.primary : colors.mutedForeground;
            return isIOS ? (
              <SymbolView
                name={focused ? 'book.fill' : 'book'}
                tintColor={iconColor}
                size={22}
              />
            ) : (
              <Feather name="book-open" size={20} color={iconColor} />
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
