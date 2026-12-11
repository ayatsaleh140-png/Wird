import React, { useEffect, useRef } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useColors } from '@/hooks/useColors';
import { QURAN_3_31 } from '@/data/sunnahs';

const WIRD_LOGO = require('@/assets/images/icon.png');

interface LaunchSplashProps {
  onFinish: () => void;
}

export function LaunchSplash({ onFinish }: LaunchSplashProps) {
  const colors = useColors();
  const dismissedRef = useRef<boolean>(false);

  const containerOpacity = useSharedValue(1);
  const contentOpacity = useSharedValue(0);
  const contentTranslateY = useSharedValue(14);
  const logoScale = useSharedValue(0.92);

  const triggerDismiss = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    containerOpacity.value = withTiming(
      0,
      { duration: 480, easing: Easing.out(Easing.cubic) },
      (finished) => {
        if (finished) {
          runOnJS(onFinish)();
        }
      },
    );
  };

  useEffect(() => {
    contentOpacity.value = withTiming(1, {
      duration: 550,
      easing: Easing.out(Easing.cubic),
    });
    contentTranslateY.value = withTiming(0, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    });
    logoScale.value = withDelay(
      60,
      withTiming(1, {
        duration: 600,
        easing: Easing.out(Easing.cubic),
      }),
    );

    const timer = setTimeout(() => {
      triggerDismiss();
    }, 2600);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
  }));

  const bodyStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: contentTranslateY.value }],
  }));

  const logoAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.overlay,
        { backgroundColor: colors.forestSurface },
        overlayStyle,
      ]}
    >
      <Pressable
        testID="launch-splash-overlay"
        onPress={triggerDismiss}
        style={styles.pressableFill}
      >
        {/* Subtle ambient geometric rings in lighter forest tones */}
        <View
          pointerEvents="none"
          style={[
            styles.ambientRingOuter,
            { borderColor: colors.sage },
          ]}
        />
        <View
          pointerEvents="none"
          style={[
            styles.ambientRingInner,
            { borderColor: colors.primary },
          ]}
        />

        <Animated.View style={[styles.centerContent, bodyStyle]}>
          {/* App Logo */}
          <Animated.View
            style={[
              styles.logoFrame,
              {
                backgroundColor: colors.background,
                borderColor: colors.forestMuted,
              },
              logoAnimStyle,
            ]}
          >
            <Image
              source={WIRD_LOGO}
              style={styles.logoImage}
              contentFit="cover"
            />
          </Animated.View>

          {/* Eyebrow + App Name */}
          <View style={styles.titleBlock}>
            <Text style={[styles.eyebrow, { color: colors.forestMuted }]}>
              YOUR DAILY DEVOTION
            </Text>
            <Text style={[styles.appName, { color: colors.forestForeground }]}>
              Wird
            </Text>
          </View>

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.forestMuted },
            ]}
          />

          {/* Surah Al-Imran Verse 31 */}
          <View style={styles.verseBlock}>
            <Text
              style={[styles.verseArabic, { color: colors.forestForeground }]}
            >
              {QURAN_3_31.arabic}
            </Text>
            <Text style={[styles.verseEnglish, { color: colors.forestMuted }]}>
              {QURAN_3_31.english}
            </Text>
            <Text style={[styles.verseRef, { color: colors.forestMuted }]}>
              {QURAN_3_31.surah}
            </Text>
          </View>
        </Animated.View>

        <Text
          style={[
            styles.tapHint,
            {
              color: colors.forestMuted,
              bottom: Platform.OS === 'web' ? 42 : 52,
            },
          ]}
        >
          Tap anywhere to continue
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 999,
  },
  pressableFill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  ambientRingOuter: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    borderWidth: 1,
    opacity: 0.22,
  },
  ambientRingInner: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1,
    opacity: 0.35,
  },
  centerContent: {
    alignItems: 'center',
    maxWidth: 320,
    gap: 16,
  },
  logoFrame: {
    width: 112,
    height: 112,
    borderRadius: 28,
    borderWidth: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  titleBlock: {
    alignItems: 'center',
    gap: 4,
  },
  eyebrow: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    opacity: 0.9,
  },
  appName: {
    fontSize: 42,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    letterSpacing: -0.5,
  },
  divider: {
    width: 44,
    height: 1.5,
    borderRadius: 1,
    opacity: 0.55,
  },
  verseBlock: {
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  verseArabic: {
    fontSize: 21,
    lineHeight: 35,
    textAlign: 'center',
    fontFamily: 'Inter_500Medium',
  },
  verseEnglish: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
    fontStyle: 'italic',
  },
  verseRef: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    opacity: 0.85,
  },
  tapHint: {
    position: 'absolute',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    opacity: 0.65,
  },
});
