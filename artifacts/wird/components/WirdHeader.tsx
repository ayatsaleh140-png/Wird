import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { ProgressStage, QURAN_3_31, STAGE_META } from '@/data/sunnahs';
import { useWird } from '@/context/WirdContext';

interface WirdHeaderProps {
  stage: ProgressStage;
  isFrontPage?: boolean;
}

export function WirdHeader({ stage, isFrontPage = false }: WirdHeaderProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { countsByStage } = useWird();

  const meta = STAGE_META[stage];
  const topPadding = Platform.OS === 'web' ? 67 : Math.max(insets.top, 14) + 10;

  const stageAccentColor =
    stage === 'want_to_practice'
      ? colors.primary
      : stage === 'practiced'
        ? colors.sage
        : stage === 'mastered'
          ? colors.oliveGold
          : colors.brown;

  const stageTintBg =
    stage === 'want_to_practice'
      ? colors.accent
      : stage === 'practiced'
        ? colors.sageLight
        : stage === 'mastered'
          ? colors.oliveGoldLight
          : colors.brownLight;

  return (
    <View style={[styles.wrapper, { paddingTop: topPadding }]}>
      {isFrontPage ? (
        <>
          {/* Front page: Title + Surah Al-Imran 3:31 Subtitle */}
          <View style={styles.frontTopRow}>
            <Text style={[styles.appName, { color: colors.foreground }]}>
              Wird
            </Text>
            <Pressable
              testID="add-sunnah-button"
              accessibilityLabel="Add Sunnah"
              onPress={() => router.push('/add-sunnah')}
              style={({ pressed }) => [
                styles.addButton,
                {
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Feather name="plus" size={19} color={colors.primaryForeground} />
            </Pressable>
          </View>

          <View style={styles.subtitleBlock}>
            <Text style={[styles.verseSubtitle, { color: colors.brown }]}>
              {QURAN_3_31.english}
            </Text>
            <Text style={[styles.verseReference, { color: colors.primary }]}>
              {QURAN_3_31.surah}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />
        </>
      ) : null}

      {/* Stage Heading Row */}
      <View style={styles.stageRow}>
        <View style={styles.stageTitleGroup}>
          <View
            style={[
              styles.stageIconBadge,
              { backgroundColor: stageTintBg },
            ]}
          >
            <Feather name={meta.icon} size={15} color={stageAccentColor} />
          </View>
          <Text style={[styles.stageTitle, { color: colors.foreground }]}>
            {meta.label}
          </Text>
          <View
            style={[
              styles.countBadge,
              { backgroundColor: stageTintBg },
            ]}
          >
            <Text style={[styles.countBadgeText, { color: stageAccentColor }]}>
              {countsByStage[stage]}
            </Text>
          </View>
        </View>

        {!isFrontPage ? (
          <Pressable
            testID="add-sunnah-button"
            accessibilityLabel="Add Sunnah"
            onPress={() => router.push('/add-sunnah')}
            style={({ pressed }) => [
              styles.addButton,
              {
                backgroundColor: colors.primary,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Feather name="plus" size={19} color={colors.primaryForeground} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    gap: 12,
  },
  frontTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  appName: {
    fontSize: 32,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.7,
  },
  subtitleBlock: {
    gap: 4,
    paddingRight: 12,
  },
  verseSubtitle: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: 'Inter_400Regular',
    fontStyle: 'italic',
  },
  verseReference: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.3,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginTop: 2,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  stageTitleGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stageIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.3,
  },
  countBadge: {
    minWidth: 26,
    height: 24,
    paddingHorizontal: 8,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
});
