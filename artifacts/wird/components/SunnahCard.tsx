import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { ProgressStage, SunnahItem } from '@/data/sunnahs';
import { useWird } from '@/context/WirdContext';

interface SunnahCardProps {
  item: SunnahItem;
}

const NEXT_STAGE_MAP: Record<
  ProgressStage,
  { next: ProgressStage; label: string; icon: 'arrow-right' | 'award' | 'refresh-cw' }
> = {
  want_to_practice: {
    next: 'practiced',
    label: 'Begin Practicing',
    icon: 'arrow-right',
  },
  practiced: {
    next: 'mastered',
    label: 'Mark Mastered',
    icon: 'award',
  },
  mastered: {
    next: 'reviving',
    label: 'Revive',
    icon: 'refresh-cw',
  },
  reviving: {
    next: 'practiced',
    label: 'Back to Practiced',
    icon: 'arrow-right',
  },
};

export function SunnahCard({ item }: SunnahCardProps) {
  const colors = useColors();
  const router = useRouter();
  const { toggleDailyPractice, setSunnahStage } = useWird();

  const isCompletedToday = item.todayCount >= item.targetCount;
  const progressRatio = Math.min(1, item.todayCount / Math.max(1, item.targetCount));
  const nextAction = NEXT_STAGE_MAP[item.stage];

  const accentColor =
    item.stage === 'want_to_practice'
      ? colors.primary
      : item.stage === 'practiced'
        ? colors.sage
        : item.stage === 'mastered'
          ? colors.oliveGold
          : colors.brown;

  const handleTogglePractice = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    toggleDailyPractice(item.id);
  };

  const handleAdvanceStage = () => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
    }
    setSunnahStage(item.id, nextAction.next);
  };

  return (
    <Pressable
      testID={`sunnah-card-${item.id}`}
      onPress={() => router.push(`/sunnah/${item.id}`)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: isCompletedToday ? accentColor : colors.border,
          borderRadius: colors.radius,
          opacity: pressed ? 0.94 : 1,
        },
      ]}
    >
      {/* Top Meta Row: Source Badge & Category */}
      <View style={styles.metaRow}>
        <View
          style={[
            styles.sourceBadge,
            { backgroundColor: colors.brownLight },
          ]}
        >
          <Feather name="book" size={11} color={colors.brown} />
          <Text style={[styles.sourceText, { color: colors.brown }]}>
            {item.source}
          </Text>
        </View>
        <Text style={[styles.categoryText, { color: colors.mutedForeground }]}>
          {item.category}
        </Text>
      </View>

      {/* Main Title & Daily Check-in Button */}
      <View style={styles.titleRow}>
        <View style={styles.titleContent}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            {item.title}
          </Text>
          <Text
            style={[styles.translation, { color: colors.mutedForeground }]}
            numberOfLines={2}
          >
            {item.translation}
          </Text>
        </View>

        <Pressable
          testID={`check-sunnah-${item.id}`}
          accessibilityLabel={
            isCompletedToday ? 'Completed today' : 'Mark practiced today'
          }
          onPress={handleTogglePractice}
          hitSlop={8}
          style={({ pressed }) => [
            styles.checkCircle,
            {
              backgroundColor: isCompletedToday ? accentColor : 'transparent',
              borderColor: isCompletedToday ? accentColor : colors.brownBorder,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <Feather
            name="check"
            size={16}
            color={isCompletedToday ? colors.primaryForeground : colors.mutedForeground}
          />
        </Pressable>
      </View>

      {/* Optional Arabic Dhikr Preview */}
      {item.arabic ? (
        <View
          style={[
            styles.arabicBox,
            {
              backgroundColor: colors.muted,
              borderColor: colors.border,
            },
          ]}
        >
          <Text
            style={[styles.arabicText, { color: colors.foreground }]}
            numberOfLines={2}
          >
            {item.arabic}
          </Text>
        </View>
      ) : null}

      {/* Progress Bar when targetCount > 1 */}
      {item.targetCount > 1 ? (
        <View style={styles.progressSection}>
          <View style={styles.progressLabels}>
            <Text style={[styles.progressHint, { color: colors.mutedForeground }]}>
              Daily Wird
            </Text>
            <Text style={[styles.progressCount, { color: accentColor }]}>
              {item.todayCount} / {item.targetCount}
            </Text>
          </View>
          <View
            style={[
              styles.progressTrack,
              { backgroundColor: colors.secondary },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.round(progressRatio * 100)}%`,
                  backgroundColor: accentColor,
                },
              ]}
            />
          </View>
        </View>
      ) : null}

      {/* Footer Row: Reference + Quick Stage Transition */}
      <View style={[styles.footerRow, { borderTopColor: colors.border }]}>
        <View style={styles.footerLeft}>
          <Text
            style={[styles.referenceText, { color: colors.mutedForeground }]}
            numberOfLines={1}
          >
            {item.reference}
          </Text>
          {item.totalPractices > 0 ? (
            <Text style={[styles.practiceCount, { color: colors.primary }]}>
              {item.totalPractices}x practiced
            </Text>
          ) : null}
        </View>

        <Pressable
          testID={`advance-sunnah-${item.id}`}
          onPress={handleAdvanceStage}
          hitSlop={6}
          style={({ pressed }) => [
            styles.stageActionPill,
            {
              backgroundColor: colors.secondary,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <Text style={[styles.stageActionText, { color: colors.secondaryForeground }]}>
            {nextAction.label}
          </Text>
          <Feather
            name={nextAction.icon}
            size={12}
            color={colors.secondaryForeground}
          />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 15,
    gap: 11,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sourceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  sourceText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  categoryText: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  titleContent: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: 'Inter_600SemiBold',
  },
  translation: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: 'Inter_400Regular',
  },
  checkCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  arabicBox: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  arabicText: {
    fontSize: 17,
    lineHeight: 28,
    textAlign: 'right',
    fontFamily: 'Inter_500Medium',
  },
  progressSection: {
    gap: 5,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressHint: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  progressCount: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  progressTrack: {
    height: 5,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  footerLeft: {
    flex: 1,
    gap: 2,
  },
  referenceText: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  practiceCount: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  stageActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  stageActionText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
});
