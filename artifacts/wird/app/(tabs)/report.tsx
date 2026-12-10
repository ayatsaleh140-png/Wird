import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { formatDateKey, useWird } from '@/context/WirdContext';

type DayMood = 'happy' | 'neutral' | 'sad' | 'future' | 'none';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function getMoodForRatio(ratio: number): 'happy' | 'neutral' | 'sad' {
  if (ratio >= 0.7) return 'happy';
  if (ratio >= 0.35) return 'neutral';
  return 'sad';
}

export default function MonthlyReportScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { dailyHistory, todayKey } = useWird();

  const now = new Date();
  const [viewYear, setViewYear] = useState<number>(now.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(now.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);

  const topPadding = Platform.OS === 'web' ? 67 : Math.max(insets.top, 14) + 10;
  const bottomPadding = Platform.OS === 'web' ? 104 : 110;

  const monthTitle = useMemo(() => {
    const d = new Date(viewYear, viewMonth, 1);
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }, [viewYear, viewMonth]);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{
      key: string;
      dayNumber: number | null;
      dateKey: string | null;
      mood: DayMood;
      completed: number;
      total: number;
      ratio: number;
    }> = [];

    for (let i = 0; i < firstDayOfWeek; i += 1) {
      cells.push({
        key: `empty-${i}`,
        dayNumber: null,
        dateKey: null,
        mood: 'none',
        completed: 0,
        total: 0,
        ratio: 0,
      });
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const cellDate = new Date(viewYear, viewMonth, day);
      const dateKey = formatDateKey(cellDate);
      const isFuture = dateKey > todayKey;
      const record = dailyHistory[dateKey];

      if (isFuture) {
        cells.push({
          key: dateKey,
          dayNumber: day,
          dateKey,
          mood: 'future',
          completed: 0,
          total: 0,
          ratio: 0,
        });
      } else if (record && record.totalActive > 0) {
        const completed = record.completedIds.length;
        const ratio = completed / record.totalActive;
        cells.push({
          key: dateKey,
          dayNumber: day,
          dateKey,
          mood: getMoodForRatio(ratio),
          completed,
          total: record.totalActive,
          ratio,
        });
      } else {
        cells.push({
          key: dateKey,
          dayNumber: day,
          dateKey,
          mood: 'none',
          completed: 0,
          total: 0,
          ratio: 0,
        });
      }
    }

    return cells;
  }, [viewYear, viewMonth, dailyHistory, todayKey]);

  const monthSummary = useMemo(() => {
    let happy = 0;
    let neutral = 0;
    let sad = 0;
    let loggedDays = 0;
    let totalRatio = 0;

    for (const cell of calendarCells) {
      if (cell.mood === 'happy') {
        happy += 1;
        loggedDays += 1;
        totalRatio += cell.ratio;
      } else if (cell.mood === 'neutral') {
        neutral += 1;
        loggedDays += 1;
        totalRatio += cell.ratio;
      } else if (cell.mood === 'sad') {
        sad += 1;
        loggedDays += 1;
        totalRatio += cell.ratio;
      }
    }

    const avgPct = loggedDays > 0 ? Math.round((totalRatio / loggedDays) * 100) : 0;
    return { happy, neutral, sad, avgPct };
  }, [calendarCells]);

  const selectedCell = useMemo(
    () => calendarCells.find((c) => c.dateKey === selectedDateKey),
    [calendarCells, selectedDateKey],
  );

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const renderFaceIcon = (mood: DayMood, size: number) => {
    if (mood === 'happy') {
      return (
        <MaterialCommunityIcons
          name="emoticon-happy-outline"
          size={size}
          color={colors.primary}
        />
      );
    }
    if (mood === 'neutral') {
      return (
        <MaterialCommunityIcons
          name="emoticon-neutral-outline"
          size={size}
          color={colors.oliveGold}
        />
      );
    }
    if (mood === 'sad') {
      return (
        <MaterialCommunityIcons
          name="emoticon-sad-outline"
          size={size}
          color={colors.brown}
        />
      );
    }
    return null;
  };

  const formatSelectedDate = (dateKey: string) => {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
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
        {/* Header */}
        <View style={styles.headerBlock}>
          <Text style={[styles.pageTitle, { color: colors.foreground }]}>
            Monthly Report
          </Text>
          <Text style={[styles.pageSubtitle, { color: colors.mutedForeground }]}>
            Daily consistency across your active Wird
          </Text>
        </View>

        {/* Summary Stat Row */}
        <View style={styles.statsRow}>
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.accent,
                borderRadius: colors.radius - 2,
              },
            ]}
          >
            <MaterialCommunityIcons
              name="emoticon-happy-outline"
              size={22}
              color={colors.primary}
            />
            <Text style={[styles.statNumber, { color: colors.primary }]}>
              {monthSummary.happy}
            </Text>
            <Text style={[styles.statLabel, { color: colors.accentForeground }]}>
              Strong
            </Text>
          </View>

          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.oliveGoldLight,
                borderRadius: colors.radius - 2,
              },
            ]}
          >
            <MaterialCommunityIcons
              name="emoticon-neutral-outline"
              size={22}
              color={colors.oliveGold}
            />
            <Text style={[styles.statNumber, { color: colors.oliveGold }]}>
              {monthSummary.neutral}
            </Text>
            <Text style={[styles.statLabel, { color: colors.oliveGold }]}>
              Steady
            </Text>
          </View>

          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.brownLight,
                borderRadius: colors.radius - 2,
              },
            ]}
          >
            <MaterialCommunityIcons
              name="emoticon-sad-outline"
              size={22}
              color={colors.brown}
            />
            <Text style={[styles.statNumber, { color: colors.brown }]}>
              {monthSummary.sad}
            </Text>
            <Text style={[styles.statLabel, { color: colors.brown }]}>
              Low
            </Text>
          </View>
        </View>

        {/* Calendar Card */}
        <View
          style={[
            styles.calendarCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          {/* Month Nav */}
          <View style={styles.monthHeader}>
            <Pressable
              onPress={handlePrevMonth}
              hitSlop={10}
              accessibilityLabel="Previous month"
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
            >
              <Feather name="chevron-left" size={20} color={colors.foreground} />
            </Pressable>
            <Text style={[styles.monthTitle, { color: colors.foreground }]}>
              {monthTitle}
            </Text>
            <Pressable
              onPress={handleNextMonth}
              hitSlop={10}
              accessibilityLabel="Next month"
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
            >
              <Feather name="chevron-right" size={20} color={colors.foreground} />
            </Pressable>
          </View>

          {/* Weekday Labels */}
          <View style={styles.weekdayRow}>
            {WEEKDAYS.map((day, idx) => (
              <View key={`${day}-${idx}`} style={styles.weekdayCell}>
                <Text
                  style={[
                    styles.weekdayText,
                    { color: colors.mutedForeground },
                  ]}
                >
                  {day}
                </Text>
              </View>
            ))}
          </View>

          {/* Days Grid */}
          <View style={styles.daysGrid}>
            {calendarCells.map((cell) => {
              if (!cell.dayNumber || !cell.dateKey) {
                return <View key={cell.key} style={styles.dayCell} />;
              }

              const isToday = cell.dateKey === todayKey;
              const isSelected = cell.dateKey === selectedDateKey;
              const cellBg =
                cell.mood === 'happy'
                  ? colors.accent
                  : cell.mood === 'neutral'
                    ? colors.oliveGoldLight
                    : cell.mood === 'sad'
                      ? colors.brownLight
                      : 'transparent';

              return (
                <Pressable
                  key={cell.key}
                  onPress={() => {
                    if (cell.dateKey && cell.mood !== 'future') {
                      setSelectedDateKey(cell.dateKey);
                    }
                  }}
                  style={styles.dayCell}
                >
                  <View
                    style={[
                      styles.dayCircle,
                      {
                        backgroundColor: cellBg,
                        borderColor: isSelected
                          ? colors.primary
                          : isToday
                            ? colors.brown
                            : 'transparent',
                        borderWidth: isSelected || isToday ? 1.5 : 0,
                      },
                    ]}
                  >
                    {cell.mood === 'happy' ||
                    cell.mood === 'neutral' ||
                    cell.mood === 'sad' ? (
                      renderFaceIcon(cell.mood, 20)
                    ) : (
                      <View
                        style={[
                          styles.futureDot,
                          { backgroundColor: colors.border },
                        ]}
                      />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.dayNumberLabel,
                      {
                        color: isToday
                          ? colors.primary
                          : colors.mutedForeground,
                        fontFamily: isToday
                          ? 'Inter_700Bold'
                          : 'Inter_400Regular',
                      },
                    ]}
                  >
                    {cell.dayNumber}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Selected Day Breakdown */}
        {selectedCell && selectedCell.dateKey && selectedCell.total > 0 ? (
          <View
            style={[
              styles.detailCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <View style={styles.detailLeft}>
              <Text style={[styles.detailDate, { color: colors.foreground }]}>
                {formatSelectedDate(selectedCell.dateKey)}
              </Text>
              <Text
                style={[styles.detailSummary, { color: colors.mutedForeground }]}
              >
                {selectedCell.completed} of {selectedCell.total} daily Sunnahs
                completed ({Math.round(selectedCell.ratio * 100)}%)
              </Text>
            </View>
            <View
              style={[
                styles.detailFaceBadge,
                {
                  backgroundColor:
                    selectedCell.mood === 'happy'
                      ? colors.accent
                      : selectedCell.mood === 'neutral'
                        ? colors.oliveGoldLight
                        : colors.brownLight,
                },
              ]}
            >
              {renderFaceIcon(selectedCell.mood, 26)}
            </View>
          </View>
        ) : null}

        {/* Legend */}
        <View
          style={[
            styles.legendCard,
            {
              backgroundColor: colors.muted,
              borderRadius: colors.radius - 2,
            },
          ]}
        >
          <View style={styles.legendRow}>
            <MaterialCommunityIcons
              name="emoticon-happy-outline"
              size={18}
              color={colors.primary}
            />
            <Text style={[styles.legendText, { color: colors.foreground }]}>
              70%+ completed — Strong day
            </Text>
          </View>
          <View style={styles.legendRow}>
            <MaterialCommunityIcons
              name="emoticon-neutral-outline"
              size={18}
              color={colors.oliveGold}
            />
            <Text style={[styles.legendText, { color: colors.foreground }]}>
              35%–69% completed — Steady day
            </Text>
          </View>
          <View style={styles.legendRow}>
            <MaterialCommunityIcons
              name="emoticon-sad-outline"
              size={18}
              color={colors.brown}
            />
            <Text style={[styles.legendText, { color: colors.foreground }]}>
              Under 35% — Needs renewal
            </Text>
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
  content: {
    paddingHorizontal: 20,
    gap: 16,
  },
  headerBlock: {
    gap: 3,
  },
  pageTitle: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.6,
  },
  pageSubtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 13,
    gap: 4,
  },
  statNumber: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
  },
  statLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  calendarCard: {
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  weekdayRow: {
    flexDirection: 'row',
  },
  weekdayCell: {
    width: '14.285%',
    alignItems: 'center',
  },
  weekdayText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 10,
  },
  dayCell: {
    width: '14.285%',
    alignItems: 'center',
    gap: 3,
  },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  futureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    opacity: 0.7,
  },
  dayNumberLabel: {
    fontSize: 10,
  },
  detailCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    padding: 15,
    gap: 12,
  },
  detailLeft: {
    flex: 1,
    gap: 3,
  },
  detailDate: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  detailSummary: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  detailFaceBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendCard: {
    padding: 14,
    gap: 8,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  legendText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
});
