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
import Svg, { Circle, G, Rect } from 'react-native-svg';
import { useColors } from '@/hooks/useColors';
import { QURAN_3_31 } from '@/data/sunnahs';
import { getSunnahImage } from '@/data/categoryImages';
import { formatDateKey, useWird } from '@/context/WirdContext';

const WIRD_LOGO = require('@/assets/images/icon.png');
const SERIF_FONT = Platform.OS === 'ios' ? 'Georgia' : 'serif';

function getMood(ratio: number): 'happy' | 'neutral' | 'sad' {
  if (ratio >= 0.7) return 'happy';
  if (ratio >= 0.35) return 'neutral';
  return 'sad';
}

export default function DailyWirdHeroScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    sunnahs,
    activeDailySunnahs,
    completedTodayActiveCount,
    countsByStage,
    dailyHistory,
    isLoading,
    toggleDailyPractice,
  } = useWird();

  const topPadding = Platform.OS === 'web' ? 67 : Math.max(insets.top, 14) + 12;
  const bottomPadding = Platform.OS === 'web' ? 104 : 112;

  const totalCount = activeDailySunnahs.length;
  const todayRatio = totalCount > 0 ? completedTodayActiveCount / totalCount : 0;
  const todayPct = Math.round(todayRatio * 100);

  const totalRemembrancesToday = useMemo(
    () => sunnahs.reduce((sum, s) => sum + s.todayCount, 0),
    [sunnahs],
  );

  // Compute current streak and best streak from dailyHistory
  const { currentStreak, bestStreak } = useMemo(() => {
    const entries = Object.entries(dailyHistory).sort(([a], [b]) =>
      a.localeCompare(b),
    );
    let best = 0;
    let running = 0;
    for (const [, rec] of entries) {
      if (rec.completedIds.length > 0) {
        running += 1;
        if (running > best) best = running;
      } else {
        running = 0;
      }
    }
    // Current streak counts backwards from today
    const today = new Date();
    let current = 0;
    for (let offset = 0; offset < 60; offset += 1) {
      const d = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - offset,
      );
      const rec = dailyHistory[formatDateKey(d)];
      if (rec && rec.completedIds.length > 0) {
        current += 1;
      } else {
        break;
      }
    }
    return { currentStreak: current, bestStreak: Math.max(best, current) };
  }, [dailyHistory]);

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

  const spotlightSunnah = useMemo(() => {
    const nextUp = activeDailySunnahs.find(
      (s) => s.todayCount < s.targetCount,
    );
    return nextUp ?? activeDailySunnahs[0] ?? sunnahs[0];
  }, [activeDailySunnahs, sunnahs]);

  const handleToggle = (id: string) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    toggleDailyPractice(id);
  };

  const renderMoodIcon = (mood: 'happy' | 'neutral' | 'sad', size: number) => {
    const iconColor =
      mood === 'happy'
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

  // Ring math for circular progress widget inside hero
  const ringSize = 86;
  const strokeWidth = 6;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - todayRatio);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: bottomPadding }}
        showsVerticalScrollIndicator={false}
      >
        {/* Deep Botanical Green Hero Section (matching reference design) */}
        <View
          style={[
            styles.heroSection,
            {
              backgroundColor: colors.forestSurface,
              paddingTop: topPadding,
            },
          ]}
        >
          {/* Subtle Geometric Rub el Hizb Watermark in top-right */}
          <View pointerEvents="none" style={styles.watermarkTopRight}>
            <Svg width={180} height={180} viewBox="0 0 180 180">
              <G opacity={0.14} stroke={colors.forestMuted} strokeWidth={6} fill="none">
                <Rect x={34} y={34} width={112} height={112} rx={16} />
                <Rect
                  x={34}
                  y={34}
                  width={112}
                  height={112}
                  rx={16}
                  transform="rotate(45 90 90)"
                />
                <Circle cx={90} cy={90} r={30} />
              </G>
            </Svg>
          </View>

          {/* Header Top Bar: YOUR DAILY DEVOTION + Wird + Logo & Add */}
          <View style={styles.heroTopRow}>
            <View style={styles.heroBrandBlock}>
              <Text style={[styles.eyebrow, { color: colors.forestMuted }]}>
                YOUR DAILY DEVOTION
              </Text>
              <View style={styles.heroTitleLine}>
                <Text
                  style={[styles.heroTitle, { color: colors.forestForeground }]}
                >
                  Wird
                </Text>
                <View
                  style={[
                    styles.heroLogoBadge,
                    {
                      borderColor: colors.forestMuted,
                      backgroundColor: colors.background,
                    },
                  ]}
                >
                  <Image
                    source={WIRD_LOGO}
                    style={styles.heroLogoImg}
                    contentFit="cover"
                  />
                </View>
              </View>
            </View>

            <Pressable
              testID="add-sunnah-button"
              accessibilityLabel="Add Sunnah"
              onPress={() => router.push('/add-sunnah')}
              style={({ pressed }) => [
                styles.heroAddButton,
                {
                  backgroundColor: colors.primary,
                  borderColor: colors.sage,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Feather
                name="plus"
                size={19}
                color={colors.forestForeground}
              />
            </Pressable>
          </View>

          {/* Full Surah Al-Imran 3:31 Arabic & English */}
          <View style={styles.heroVerseBlock}>
            <Text
              style={[
                styles.heroArabicVerse,
                { color: colors.forestForeground },
              ]}
            >
              {QURAN_3_31.arabic}
            </Text>

            <Text
              style={[
                styles.heroEnglishVerse,
                { color: colors.forestForeground },
              ]}
            >
              {QURAN_3_31.english}
            </Text>

            <Text style={[styles.heroVerseRef, { color: colors.forestMuted }]}>
              {QURAN_3_31.surah}
            </Text>
          </View>

          {/* Frosted Translucent Green Progress Card */}
          <View
            style={[
              styles.heroProgressCard,
              {
                backgroundColor: colors.primary,
                borderColor: colors.sage,
                borderRadius: colors.radius + 4,
              },
            ]}
          >
            {/* Circular Progress Ring */}
            <View style={styles.ringWrapper}>
              <Svg width={ringSize} height={ringSize}>
                <Circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  stroke={colors.sage}
                  strokeWidth={strokeWidth}
                  fill="none"
                  opacity={0.45}
                />
                <Circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  stroke={colors.forestForeground}
                  strokeWidth={strokeWidth}
                  fill="none"
                  strokeDasharray={`${circumference} ${circumference}`}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  transform={`rotate(-90 ${ringSize / 2} ${ringSize / 2})`}
                />
              </Svg>
              <View style={styles.ringCenterText}>
                <Text
                  style={[
                    styles.ringPct,
                    { color: colors.forestForeground },
                  ]}
                >
                  {todayPct}%
                </Text>
              </View>
            </View>

            {/* Right Stats */}
            <View style={styles.heroStatsCol}>
              <View style={styles.keptRow}>
                <Text
                  style={[
                    styles.keptBigNum,
                    { color: colors.forestForeground },
                  ]}
                >
                  {completedTodayActiveCount}
                </Text>
                <Text style={[styles.keptLabel, { color: colors.forestMuted }]}>
                  {' '}
                  of {totalCount} kept
                </Text>
              </View>

              <View style={styles.streakRow}>
                <MaterialCommunityIcons
                  name="fire"
                  size={15}
                  color={colors.oliveGoldLight}
                />
                <Text
                  style={[
                    styles.streakText,
                    { color: colors.forestForeground },
                  ]}
                >
                  {currentStreak} day streak
                </Text>
                <Text
                  style={[styles.bestStreakText, { color: colors.forestMuted }]}
                >
                  · best {bestStreak}
                </Text>
              </View>

              <Text
                style={[styles.remembrancesText, { color: colors.forestMuted }]}
              >
                {totalRemembrancesToday}{' '}
                {totalRemembrancesToday === 1 ? 'remembrance' : 'remembrances'}{' '}
                today
              </Text>
            </View>
          </View>
        </View>

        {/* Warm Light Beige Widgets Area Below Hero */}
        <View style={styles.widgetsContainer}>
          {/* Monthly Report Snapshot + Featured Sunnah Spotlight */}
          <Pressable
            onPress={() => router.push('/(tabs)/report')}
            style={({ pressed }) => [
              styles.reportWidget,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius + 2,
                opacity: pressed ? 0.92 : 1,
              },
            ]}
          >
            <View style={styles.reportWidgetLeft}>
              <Text style={[styles.widgetEyebrow, { color: colors.brown }]}>
                MONTHLY REPORT
              </Text>
              <Text
                style={[styles.reportWidgetTitle, { color: colors.foreground }]}
              >
                {strongDaysCount} strong days this month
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
                  {renderMoodIcon(d.mood, 15)}
                </View>
              ))}
            </View>
          </Pressable>

          {/* Featured Sunnah Picture Widget */}
          {spotlightSunnah ? (
            <Pressable
              onPress={() => router.push(`/sunnah/${spotlightSunnah.id}`)}
              style={({ pressed }) => [
                styles.spotlightWidget,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderRadius: colors.radius + 2,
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
                <Text style={[styles.widgetEyebrow, { color: colors.primary }]}>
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

          {/* Three Compact Progress Mini-Widgets */}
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
                Daily Wird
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
              onPress={() => router.push('/(tabs)/progress')}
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
                Tried Once
              </Text>
            </Pressable>
          </View>

          {/* Daily Wird Checklist Widget */}
          <View
            style={[
              styles.checklistWidget,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius + 2,
              },
            ]}
          >
            <View style={styles.checklistHeader}>
              <Text
                style={[styles.checklistTitle, { color: colors.foreground }]}
              >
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
              <Pressable
                onPress={() => router.push('/(tabs)/sunnahs')}
                style={styles.emptyChecklistBox}
              >
                <Text
                  style={[styles.emptyText, { color: colors.mutedForeground }]}
                >
                  Open any Sunnah and select Move to Daily Wird to track it
                  here.
                </Text>
              </Pressable>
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
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  heroSection: {
    paddingHorizontal: 20,
    paddingBottom: 22,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
    gap: 16,
  },
  watermarkTopRight: {
    position: 'absolute',
    top: -18,
    right: -34,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  heroBrandBlock: {
    gap: 4,
  },
  eyebrow: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 2.2,
  },
  heroTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroTitle: {
    fontSize: 44,
    lineHeight: 50,
    fontFamily: SERIF_FONT,
    letterSpacing: -0.5,
  },
  heroLogoBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
    marginTop: 4,
  },
  heroLogoImg: {
    width: '100%',
    height: '100%',
  },
  heroAddButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  heroVerseBlock: {
    gap: 10,
  },
  heroArabicVerse: {
    fontSize: 21,
    lineHeight: 36,
    textAlign: 'right',
    fontFamily: 'Inter_500Medium',
  },
  heroEnglishVerse: {
    fontSize: 14,
    lineHeight: 22,
    fontFamily: SERIF_FONT,
    fontStyle: 'italic',
    opacity: 0.94,
  },
  heroVerseRef: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 1.6,
    opacity: 0.85,
  },
  heroProgressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 16,
    gap: 18,
    marginTop: 2,
  },
  ringWrapper: {
    width: 86,
    height: 86,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenterText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringPct: {
    fontSize: 20,
    fontFamily: SERIF_FONT,
    fontWeight: '600',
  },
  heroStatsCol: {
    flex: 1,
    gap: 5,
  },
  keptRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  keptBigNum: {
    fontSize: 26,
    fontFamily: SERIF_FONT,
    fontWeight: '600',
  },
  keptLabel: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  streakText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  bestStreakText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  remembrancesText: {
    fontSize: 12.5,
    fontFamily: 'Inter_400Regular',
    opacity: 0.9,
  },
  widgetsContainer: {
    paddingHorizontal: 18,
    paddingTop: 16,
    gap: 13,
  },
  reportWidget: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  reportWidgetLeft: {
    flex: 1,
    gap: 3,
  },
  reportWidgetTitle: {
    fontSize: 14.5,
    fontFamily: 'Inter_600SemiBold',
  },
  widgetEyebrow: {
    fontSize: 10.5,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.8,
  },
  miniFacesRow: {
    flexDirection: 'row',
    gap: 5,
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
    width: 68,
    height: 68,
    borderRadius: 13,
  },
  spotlightBody: {
    flex: 1,
    gap: 3,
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
  emptyChecklistBox: {
    paddingVertical: 10,
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: 'Inter_400Regular',
    paddingBottom: 6,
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
