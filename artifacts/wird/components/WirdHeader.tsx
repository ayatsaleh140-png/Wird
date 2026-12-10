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
  showFullVerse?: boolean;
}

export function WirdHeader({ stage, showFullVerse = false }: WirdHeaderProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { countsByStage, completedTodayCount, sunnahs } = useWird();

  const meta = STAGE_META[stage];
  const topPadding = Platform.OS === 'web' ? 67 : Math.max(insets.top, 14) + 8;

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
      {/* Brand row */}
      <View style={styles.brandRow}>
        <View style={styles.brandLeft}>
          <View style={styles.wordmarkRow}>
            <Text style={[styles.appName, { color: colors.foreground }]}>
              Wird
            </Text>
            <View
              style={[
                styles.meaningPill,
                { backgroundColor: colors.secondary, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.meaningText, { color: colors.brown }]}>
                Daily Devotion
              </Text>
            </View>
          </View>
          <Text
            style={[styles.verseSubtitleInline, { color: colors.mutedForeground }]}
            numberOfLines={1}
          >
            {QURAN_3_31.reference} · Follow the Prophetic Sunnah
          </Text>
        </View>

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
          <Feather name="plus" size={20} color={colors.primaryForeground} />
        </Pressable>
      </View>

      {/* Featured Qur'an 3:31 Verse Card */}
      {showFullVerse ? (
        <View
          style={[
            styles.verseCard,
            {
              backgroundColor: colors.forestSurface,
              borderRadius: colors.radius,
            },
          ]}
        >
          <View style={styles.verseCardHeader}>
            <View style={styles.verseBadgeRow}>
              <Feather name="book-open" size={13} color={colors.forestMuted} />
              <Text style={[styles.verseRefLabel, { color: colors.forestMuted }]}>
                {QURAN_3_31.surah}
              </Text>
            </View>
            <Text style={[styles.todayCounter, { color: colors.forestMuted }]}>
              {completedTodayCount}/{sunnahs.length} today
            </Text>
          </View>

          <Text style={[styles.verseArabic, { color: colors.forestForeground }]}>
            {QURAN_3_31.arabic}
          </Text>

          <Text style={[styles.verseEnglish, { color: colors.forestMuted }]}>
            {QURAN_3_31.english}
          </Text>
        </View>
      ) : (
        <View
          style={[
            styles.compactVerseCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius - 2,
            },
          ]}
        >
          <View
            style={[
              styles.compactVerseBar,
              { backgroundColor: colors.brown },
            ]}
          />
          <View style={styles.compactVerseBody}>
            <Text
              style={[styles.compactVerseQuote, { color: colors.foreground }]}
              numberOfLines={2}
            >
              {QURAN_3_31.english}
            </Text>
            <Text style={[styles.compactVerseRef, { color: colors.brown }]}>
              {QURAN_3_31.reference}
            </Text>
          </View>
        </View>
      )}

      {/* Stage Title & Count */}
      <View style={styles.stageRow}>
        <View style={styles.stageTitleGroup}>
          <View
            style={[
              styles.stageIconBadge,
              { backgroundColor: stageTintBg },
            ]}
          >
            <Feather name={meta.icon} size={16} color={stageAccentColor} />
          </View>
          <View style={styles.stageTextGroup}>
            <Text style={[styles.stageTitle, { color: colors.foreground }]}>
              {meta.label}
            </Text>
            <Text
              style={[styles.stageTagline, { color: colors.mutedForeground }]}
              numberOfLines={2}
            >
              {meta.tagline}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.countBadge,
            { backgroundColor: stageTintBg, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.countBadgeText, { color: stageAccentColor }]}>
            {countsByStage[stage]}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 18,
    paddingBottom: 10,
    gap: 14,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brandLeft: {
    flex: 1,
    gap: 2,
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  appName: {
    fontSize: 30,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.6,
  },
  meaningPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  meaningText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.3,
  },
  verseSubtitleInline: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verseCard: {
    padding: 16,
    gap: 10,
  },
  verseCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  verseBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  verseRefLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  todayCounter: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  verseArabic: {
    fontSize: 20,
    lineHeight: 32,
    textAlign: 'right',
    fontFamily: 'Inter_500Medium',
  },
  verseEnglish: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: 'Inter_400Regular',
    fontStyle: 'italic',
  },
  compactVerseCard: {
    flexDirection: 'row',
    borderWidth: 1,
    overflow: 'hidden',
    paddingVertical: 10,
    paddingRight: 14,
    paddingLeft: 0,
  },
  compactVerseBar: {
    width: 4,
    marginRight: 12,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  compactVerseBody: {
    flex: 1,
    gap: 3,
  },
  compactVerseQuote: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Inter_400Regular',
    fontStyle: 'italic',
  },
  compactVerseRef: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.3,
  },
  stageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 2,
  },
  stageTitleGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  stageIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageTextGroup: {
    flex: 1,
    gap: 2,
  },
  stageTitle: {
    fontSize: 19,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.3,
  },
  stageTagline: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
  },
  countBadge: {
    minWidth: 34,
    height: 30,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeText: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
});
