import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { ProgressStage, SunnahItem } from '@/data/sunnahs';
import { useWird } from '@/context/WirdContext';

type ProgressFilter =
  | 'all'
  | 'practiced'
  | 'mastered'
  | 'reviving'
  | 'want_to_practice'
  | 'unassigned';

type SectionKey = ProgressStage | 'unassigned';

const SECTIONS: Array<{
  key: SectionKey;
  title: string;
  actionLabel?: string;
  nextStage?: ProgressStage;
  icon: 'repeat' | 'award' | 'refresh-cw' | 'bookmark' | 'circle';
}> = [
  {
    key: 'practiced',
    title: 'Move to Daily Wird',
    actionLabel: 'Master',
    nextStage: 'mastered',
    icon: 'repeat',
  },
  {
    key: 'mastered',
    title: 'Mastered',
    icon: 'award',
  },
  {
    key: 'reviving',
    title: 'Reviving',
    actionLabel: 'Daily Wird',
    nextStage: 'practiced',
    icon: 'refresh-cw',
  },
  {
    key: 'want_to_practice',
    title: 'Tried at Least Once',
    actionLabel: 'Move to Daily Wird',
    nextStage: 'practiced',
    icon: 'bookmark',
  },
  {
    key: 'unassigned',
    title: 'Not Yet Selected',
    icon: 'circle',
  },
];

export default function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { sunnahs, countsByStage, unassignedCount, setSunnahStage } = useWird();

  const [filter, setFilter] = useState<ProgressFilter>('all');

  const topPadding = Platform.OS === 'web' ? 67 : Math.max(insets.top, 14) + 10;
  const bottomPadding = Platform.OS === 'web' ? 104 : 110;

  const grouped = useMemo(() => {
    const map: Record<SectionKey, SunnahItem[]> = {
      practiced: [],
      mastered: [],
      reviving: [],
      want_to_practice: [],
      unassigned: [],
    };
    for (const s of sunnahs) {
      if (s.stage) {
        map[s.stage].push(s);
      } else {
        map.unassigned.push(s);
      }
    }
    return map;
  }, [sunnahs]);

  const visibleSections = useMemo(
    () =>
      filter === 'all'
        ? SECTIONS
        : SECTIONS.filter((sec) => sec.key === filter),
    [filter],
  );

  const handleQuickMove = (id: string, next: ProgressStage) => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
    }
    setSunnahStage(id, next);
  };

  const getStageColors = (key: SectionKey) => {
    if (key === 'practiced') {
      return { fg: colors.primary, bg: colors.accent };
    }
    if (key === 'mastered') {
      return { fg: colors.oliveGold, bg: colors.oliveGoldLight };
    }
    if (key === 'reviving') {
      return { fg: colors.brown, bg: colors.brownLight };
    }
    if (key === 'want_to_practice') {
      return { fg: colors.secondaryForeground, bg: colors.secondary };
    }
    return { fg: colors.mutedForeground, bg: colors.muted };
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
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={[styles.pageTitle, { color: colors.foreground }]}>
              Wird Progress
            </Text>
            <Text
              style={[styles.pageSubtitle, { color: colors.mutedForeground }]}
            >
              Tap any Sunnah to select its progress stage
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/add-sunnah')}
            accessibilityLabel="Add custom Sunnah"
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

        {/* Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {(
            [
              { key: 'all', label: `All (${sunnahs.length})` },
              {
                key: 'practiced',
                label: `Daily Wird (${countsByStage.practiced})`,
              },
              {
                key: 'mastered',
                label: `Mastered (${countsByStage.mastered})`,
              },
              {
                key: 'reviving',
                label: `Reviving (${countsByStage.reviving})`,
              },
              {
                key: 'want_to_practice',
                label: `Tried Once (${countsByStage.want_to_practice})`,
              },
              {
                key: 'unassigned',
                label: `Not Selected (${unassignedCount})`,
              },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setFilter(tab.key)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    {
                      color: active
                        ? colors.primaryForeground
                        : colors.secondaryForeground,
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Sections */}
        {visibleSections.map((section) => {
          const items = grouped[section.key];
          const badgeColors = getStageColors(section.key);

          return (
            <View key={section.key} style={styles.sectionBlock}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleLeft}>
                  <View
                    style={[
                      styles.sectionIcon,
                      { backgroundColor: badgeColors.bg },
                    ]}
                  >
                    <Feather
                      name={section.icon}
                      size={14}
                      color={badgeColors.fg}
                    />
                  </View>
                  <Text
                    style={[styles.sectionTitle, { color: colors.foreground }]}
                  >
                    {section.title}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.sectionCount,
                    { color: colors.mutedForeground },
                  ]}
                >
                  {items.length}
                </Text>
              </View>

              {items.length === 0 ? (
                <View
                  style={[
                    styles.emptySection,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderRadius: colors.radius - 2,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.emptySectionText,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    No Sunnahs in {section.title} yet.
                  </Text>
                </View>
              ) : (
                <View style={styles.itemsList}>
                  {items.map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => router.push(`/sunnah/${item.id}`)}
                      style={({ pressed }) => [
                        styles.rowCard,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                          borderRadius: colors.radius - 2,
                          opacity: pressed ? 0.9 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.rowTitle, { color: colors.foreground }]}
                        numberOfLines={2}
                      >
                        {item.title}
                      </Text>

                      {section.actionLabel && section.nextStage ? (
                        <Pressable
                          onPress={() =>
                            handleQuickMove(item.id, section.nextStage!)
                          }
                          hitSlop={6}
                          style={({ pressed }) => [
                            styles.quickAction,
                            {
                              backgroundColor:
                                section.key === 'want_to_practice'
                                  ? colors.primary
                                  : colors.secondary,
                              opacity: pressed ? 0.8 : 1,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.quickActionText,
                              {
                                color:
                                  section.key === 'want_to_practice'
                                    ? colors.primaryForeground
                                    : colors.secondaryForeground,
                              },
                            ]}
                          >
                            {section.actionLabel}
                          </Text>
                        </Pressable>
                      ) : (
                        <Feather
                          name="chevron-right"
                          size={17}
                          color={colors.mutedForeground}
                        />
                      )}
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          );
        })}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerText: {
    flex: 1,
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
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterScroll: {
    gap: 8,
    paddingBottom: 2,
  },
  filterPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterPillText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  sectionBlock: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  sectionIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  sectionCount: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  itemsList: {
    gap: 9,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: 14,
    gap: 12,
  },
  rowTitle: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    fontFamily: 'Inter_500Medium',
  },
  quickAction: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  quickActionText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  emptySection: {
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
  },
  emptySectionText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
});
