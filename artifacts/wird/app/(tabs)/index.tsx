import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { QURAN_3_31 } from '@/data/sunnahs';
import { getSunnahImage } from '@/data/categoryImages';
import { formatDateKey, useWird } from '@/context/WirdContext';

const WIRD_LOGO = require('@/assets/images/icon.png');

function formatShortToday(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function getMood(ratio: number): 'happy' | 'neutral' | 'sad' {
  if (ratio >= 0.7) return 'happy';
  if (ratio >= 0.35) return 'neutral';
  return 'sad';
}

export default function DailyWirdWidgetsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    activeDailySunnahs,
    completedTodayActiveCount,
    countsByStage,
    dailyHistory,
    isLoading,
    toggleDailyPractice,
  } = useWird();

  const topPadding = Platform.OS === 'web' ? 67 : Math.max(insets.top, 14) + 10;
  const bottomPadding = Platform.OS === 'web' ? 104 : 112;

  const totalCount = activeDailySunnahs.length;
  const todayRatio = totalCount > 0 ? completedTodayActiveCount / totalCount : 0;
  const todayPct = Math.round(todayRatio * 100);
  const todayMood = getMood(todayRatio);

  // Recent 5 days for the Monthly Snapshot widget
  const recentFiveDays = useMemo(() => {
    const today = new Date();
    const list: Array<{ key: string; mood: 'happy' | 'neutral' | 'sad' }> = [];
    for (let offset = 4; offset >= 0; offset -= 1) {
      const d = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - offset,
      );
      const key = formatDateKey(d);
      const rec = dailyHistory[key];
      const ratio =
        rec && rec.totalActive > 0
          ? rec.completedIds.length / rec.totalActive
          : 0;
      list.push({ key, mood: getMood(ratio) });
    }
    return list;
  }, [dailyHistory]);

  const strongDaysCount = useMemo(() => {
    const today = new Date();
    const prefix = `${today.getFullYear()}-${String(
      today.getMonth() + 1,
    ).padStart(2, '0')}`;
    let count = 0;
    for (const [dateKey, rec] of Object.entries(dailyHistory)) {
      if (dateKey.startsWith(prefix) && rec.totalActive > 0) {
        if (rec.completedIds.length / rec.totalActive >= 0.7) {
          count += 1;
        }
      }
    }
    return count;
  }, [dailyHistory]);

  // Featured Sunnah spotlight: first uncompleted active Sunnah, or first active Sunnah
  const spotlightSunnah = useMemo(() => {
    const nextUp = activeDailySunnahs.find(
      (s) => s.todayCount < s.targetCount,
    );
    return nextUp ?? activeDailySunnahs[0];
  }, [activeDailySunnahs]);

  const handleToggle = (id: string) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    toggleDailyPractice(id);
  };

  const renderMoodIcon = (
    mood: 'happy' | 'neutral' | 'sad',
    size: number,
    onDark = false,
  ) => {
    const iconColor = onDark
      ? colors.forestForeground
      : mood === 'happy'
        ? colors.primary
        : mood === 'neutral'
          ? colors.oliveGold
          : colors.brown;

    const iconName =
      mood === 'happy'
        ? 'emoticon-happy-outline'
        : mood === 'neutral'
          ? 'emoticon-neutral-outline'
          : 'emoticon-sad-outline';

    return (
      <MaterialCommunityIcons name={iconName} size={size} color={iconColor} />
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPadding, paddingBottom: bottomPadding },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Brand Header with Logo + Title + Surah Al-Imran 3:31 Subtitle */}
        <View style={styles.headerBlock}>
          <View style={styles.titleRow}>
            <View style={styles.brandGroup}>
              <View
                style={[
                  styles.logoBadge,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.card,
                  },
                ]}
              >
                <Image
                  source={WIRD_LOGO}
                  style={styles.logoImg}
                  contentFit="cover"
                />
              </View>
              <Text style={[styles.appTitle, { color: colors.foreground }]}>
                Wird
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
              <Feather
                name="plus"
                size={19}
                color={colors.primaryForeground}
              />
            </Pressable>
          </View>

          <View style={styles.subtitleBlock}>
            <Text style={[styles.verseText, { color: colors.brown }]}>
              {QURAN_3_31.english}
            </Text>
            <Text style={[styles.verseRef, { color: colors.primary }]}>
              {QURAN_3_31.surah}
            </Text>
          </View>
        </View>

        {/* Row 1: Two Square Bento Widgets */}
        <View style={styles.widgetRow}>
          {/* Widget 1: Today's Wird (Deep Forest Green) */}
          <View
            style={[
              styles.squareWidget,
              {
                backgroundColor: colors.forestSurface,
                borderRadius: colors.radius + 4,
              },
            ]}
          >
            <View style={styles.widgetTopRow}>
              <Text
                style={[
                  styles.widgetEyebrow,
                  { color: colors.forestMuted },
                ]}
              >
                TODAY
              </Text>
              {renderMoodIcon(todayMood, 22, true)}
            </View>

            <View style={styles.widgetMetricBlock}>
              <Text
                style={[
                  styles.bigMetric,
                  { color: colors.forestForeground },
                ]}
              >
                {completedTodayActiveCount}
                <Text
                  style={[styles.bigMetricSub, { color: colors.forestMuted }]}
                >
                  /{totalCount}
                </Text>
              </Text>
              <Text
                style={[styles.widgetCaption, { color: colors.forestMuted }]}
              >
                {formatShortToday()} · {todayPct}%
              </Text>
            </View>

            <View
              style={[
                styles.darkProgressTrack,
                { backgroundColor: colors.primary },
              ]}
            >
              <View
                style={[
                  styles.darkProgressFill,
                  {
                    width: `${todayPct}%`,
                    backgroundColor: colors.forestForeground,
                  },
                ]}
              />
            </View>
          </View>

          {/* Widget 2: Monthly Report Snapshot */}
          <Pressable
            onPress={() => router.push('/(tabs)/report')}
            style={({ pressed }) => [
              styles.squareWidget,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: colors.radius + 4,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <View style={styles.widgetTopRow}>
              <Text
                style={[styles.widgetEyebrow, { color: colors.brown }]}
              >
                REPORT
              </Text>
              <Feather
                name="arrow-up-right"
                size={16}
                color={colors.mutedForeground}
              />
            </View>

            <View style={styles.widgetMetricBlock}>
              <Text style={[styles.bigMetric, { color: colors.foreground }]}>
                {strongDaysCount}
              </Text>
              <Text
                style={[
                  styles.widgetCaption,
                  { color: colors.mutedForeground },
                ]}
              >
                Strong days this month
              </Text>
            </View>

            <View style={styles.miniFacesRow}>
              {recentFiveDays.map((d) => (
                <View
                  key={d.key}
                  style={[
                    styles.miniFaceDot,
                    {
                      backgroundColor:
                        d.mood === 'happy'
                          ? colors.accent
                          : d.mood === 'neutral'
                            ? colors.oliveGoldLight
                            : colors.brownLight,
                    },
                  ]}
                >
                  {renderMoodIcon(d.mood, 15, false)}
                </View>
              ))}
            </View>
          </Pressable>
        </View>

        {/* Row 2: Featured Sunnah Picture Widget */}
        {spotlightSunnah ? (
          <Pressable
            onPress={() => router.push(`/sunnah/${spotlightSunnah.id}`)}
            style={({ pressed }) => [
              styles.spotlightWidget,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius + 4,
                opacity: pressed ? 0.92 : 1,
              },
            ]}
          >
            <Image
              source={getSunnahImage(spotlightSunnah)}
              style={[
                styles.spotlightImage,
                { backgroundColor: colors.secondary },
              ]}
              contentFit="cover"
              transition={200}
            />
            <View style={styles.spotlightBody}>
              <Text
                style={[styles.widgetEyebrow, { color: colors.primary }]}
              >
                NEXT IN YOUR WIRD
              </Text>
              <Text
                style={[styles.spotlightTitle, { color: colors.foreground }]}
                numberOfLines={2}
              >
                {spotlightSunnah.title}
              </Text>
              <Text
                style={[styles.spotlightMeta, { color: colors.brown }]}
                numberOfLines={1}
              >
                Tap for narration & dhikr
              </Text>
            </View>
            <Feather
              name="chevron-right"
              size={18}
              color={colors.mutedForeground}
            />
          </Pressable>
        ) : null}

        {/* Row 3: Three Compact Progress Widgets */}
        <View style={styles.miniWidgetRow}>
          <Pressable
            onPress={() => router.push('/(tabs)/progress')}
            style={({ pressed }) => [
              styles.miniWidget,
              {
                backgroundColor: colors.accent,
                borderRadius: colors.radius,
                opacity: pressed ? 0.88 : 1,
              },
            ]}
          >
            <Text style={[styles.miniWidgetNum, { color: colors.primary }]}>
              {countsByStage.practiced}
            </Text>
            <Text
              style={[
                styles.miniWidgetLabel,
                { color: colors.accentForeground },
              ]}
            >
              Practicing
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(tabs)/progress')}
            style={({ pressed }) => [
              styles.miniWidget,
              {
                backgroundColor: colors.oliveGoldLight,
                borderRadius: colors.radius,
                opacity: pressed ? 0.88 : 1,
              },
            ]}
          >
            <Text style={[styles.miniWidgetNum, { color: colors.oliveGold }]}>
              {countsByStage.mastered}
            </Text>
            <Text
              style={[styles.miniWidgetLabel, { color: colors.oliveGold }]}
            >
              Mastered
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(tabs)/sunnahs')}
            style={({ pressed }) => [
              styles.miniWidget,
              {
                backgroundColor: colors.brownLight,
                borderRadius: colors.radius,
                opacity: pressed ? 0.88 : 1,
              },
            ]}
          >
            <Text style={[styles.miniWidgetNum, { color: colors.brown }]}>
              {countsByStage.want_to_practice}
            </Text>
            <Text style={[styles.miniWidgetLabel, { color: colors.brown }]}>
              Can Add
            </Text>
          </Pressable>
        </View>

        {/* Row 4: Daily Wird Checklist Widget */}
        <View
          style={[
            styles.checklistWidget,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius + 4,
            },
          ]}
        >
          <View style={styles.checklistHeader}>
            <Text style={[styles.checklistTitle, { color: colors.foreground }]}>
              Daily Wird Checklist
            </Text>
            <Text
              style={[
                styles.checklistCount,
                { color: colors.mutedForeground },
              ]}
            >
              {completedTodayActiveCount} of {totalCount}
            </Text>
          </View>

          {isLoading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : activeDailySunnahs.length === 0 ? (
            <Text
              style={[styles.emptyText, { color: colors.mutedForeground }]}
            >
              Add Sunnahs from the Progress tab to start your daily tracker.
            </Text>
          ) : (
            activeDailySunnahs.map((item, idx) => {
              const isDone = item.todayCount >= item.targetCount;
              const isLast = idx === activeDailySunnahs.length - 1;
              return (
                <Pressable
                  key={item.id}
                  testID={`sunnah-card-${item.id}`}
                  onPress={() => router.push(`/sunnah/${item.id}`)}
                  style={({ pressed }) => [
                    styles.checkRow,
                    !isLast && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.border,
                    },
                    { opacity: pressed ? 0.8 : 1 },
                  ]}
                >
                  <Pressable
                    testID={`check-sunnah-${item.id}`}
                    onPress={() => handleToggle(item.id)}
                    hitSlop={10}
                    style={[
                      styles.checkCircle,
                      {
                        backgroundColor: isDone
                          ? colors.primary
                          : 'transparent',
                        borderColor: isDone
                          ? colors.primary
                          : colors.brownBorder,
                      },
                    ]}
                  >
                    {isDone ? (
                      <Feather
                        name="check"
                        size={13}
                        color={colors.primaryForeground}
                      />
                    ) : null}
                  </Pressable>

                  <Text
                    style={[
                      styles.checkRowTitle,
                      {
                        color: isDone
                          ? colors.mutedForeground
                          : colors.foreground,
                      },
                    ]}
                    numberOfLines={2}
                  >
                    {item.title}
                  </Text>

                  <Feather
                    name="chevron-right"
                    size={16}
                    color={colors.mutedForeground}
                  />
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    gap: 14,
  },
  headerBlock: {
    gap: 10,
    marginBottom: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 1,
    overflow: 'hidden',
  },
  logoImg: {
    width: '100%',
    height: '100%',
  },
  appTitle: {
    fontSize: 30,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.7,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitleBlock: {
    gap: 3,
    paddingRight: 8,
  },
  verseText: {
    fontSize: 13.5,
    lineHeight: 20,
    fontFamily: 'Inter_400Regular',
    fontStyle: 'italic',
  },
  verseRef: {
    fontSize: 11.5,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.3,
  },
  widgetRow: {
    flexDirection: 'row',
    gap: 12,
  },
  squareWidget: {
    flex: 1,
    padding: 15,
    minHeight: 152,
    justifyContent: 'space-between',
    gap: 10,
  },
  widgetTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  widgetEyebrow: {
    fontSize: 10.5,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.8,
  },
  widgetMetricBlock: {
    gap: 2,
  },
  bigMetric: {
    fontSize: 30,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.8,
  },
  bigMetricSub: {
    fontSize: 17,
    fontFamily: 'Inter_500Medium',
  },
  widgetCaption: {
    fontSize: 11.5,
    fontFamily: 'Inter_500Medium',
  },
  darkProgressTrack: {
    height: 5,
    borderRadius: 999,
    overflow: 'hidden',
  },
  darkProgressFill: {
    height: '100%',
    borderRadius: 999,
  },
  miniFacesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  miniFaceDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spotlightWidget: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 11,
    paddingRight: 14,
    gap: 13,
  },
  spotlightImage: {
    width: 72,
    height: 72,
    borderRadius: 14,
  },
  spotlightBody: {
    flex: 1,
    gap: 4,
  },
  spotlightTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontFamily: 'Inter_600SemiBold',
  },
  spotlightMeta: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  miniWidgetRow: {
    flexDirection: 'row',
    gap: 10,
  },
  miniWidget: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 2,
  },
  miniWidgetNum: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
  },
  miniWidgetLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  checklistWidget: {
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 4,
  },
  checklistHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
  },
  checklistTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.2,
  },
  checklistCount: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  loadingWrap: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    paddingVertical: 14,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 12,
  },
  checkCircle: {
    width: 23,
    height: 23,
    borderRadius: 11.5,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkRowTitle: {
    flex: 1,
    fontSize: 14.5,
    lineHeight: 20,
    fontFamily: 'Inter_500Medium',
  },
});
