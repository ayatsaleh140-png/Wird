import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { QURAN_3_31, SunnahItem } from '@/data/sunnahs';
import { useWird } from '@/context/WirdContext';
import { SunnahCard } from '@/components/SunnahCard';

const WIRD_LOGO = require('@/assets/images/icon.png');

function formatTodayLabel(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export default function DailyWirdScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    activeDailySunnahs,
    completedTodayActiveCount,
    isLoading,
  } = useWird();

  const topPadding = Platform.OS === 'web' ? 67 : Math.max(insets.top, 14) + 10;
  const bottomPadding = Platform.OS === 'web' ? 104 : 110;

  const totalCount = activeDailySunnahs.length;
  const completionPct =
    totalCount > 0
      ? Math.round((completedTodayActiveCount / totalCount) * 100)
      : 0;

  const renderHeader = () => (
    <View style={[styles.header, { paddingTop: topPadding }]}>
      {/* Front page title + logo + Surah Al-Imran 3:31 subtitle */}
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
          <Feather name="plus" size={19} color={colors.primaryForeground} />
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

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      {/* Daily Tracker Summary Bar */}
      <View style={styles.trackerHeader}>
        <View style={styles.trackerLeft}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Daily Wird Tracker
          </Text>
          <Text style={[styles.dateText, { color: colors.mutedForeground }]}>
            {formatTodayLabel()}
          </Text>
        </View>
        <View
          style={[
            styles.progressPill,
            { backgroundColor: colors.accent },
          ]}
        >
          <Text
            style={[
              styles.progressPillText,
              { color: colors.accentForeground },
            ]}
          >
            {completedTodayActiveCount} / {totalCount}
          </Text>
        </View>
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
              width: `${completionPct}%`,
              backgroundColor: colors.primary,
            },
          ]}
        />
      </View>
    </View>
  );

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View style={styles.emptyWrap}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      );
    }
    return (
      <View
        style={[
          styles.emptyCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius,
          },
        ]}
      >
        <Feather name="check-circle" size={24} color={colors.brown} />
        <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
          No active Wird yet
        </Text>
        <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
          Open the Progress tab to add Sunnahs to your daily practice.
        </Text>
      </View>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList<SunnahItem>
        data={activeDailySunnahs}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.cardWrap}>
            <SunnahCard item={item} />
          </View>
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={{ paddingBottom: bottomPadding }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 12,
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
    fontSize: 32,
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
    gap: 4,
    paddingRight: 10,
  },
  verseText: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: 'Inter_400Regular',
    fontStyle: 'italic',
  },
  verseRef: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.3,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 2,
  },
  trackerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trackerLeft: {
    gap: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.3,
  },
  dateText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  progressPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  progressPillText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  cardWrap: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  emptyWrap: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyCard: {
    marginHorizontal: 20,
    padding: 24,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  emptySubtitle: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
});
