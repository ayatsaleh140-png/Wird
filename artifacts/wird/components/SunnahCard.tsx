import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { SunnahItem } from '@/data/sunnahs';
import { useWird } from '@/context/WirdContext';

interface SunnahCardProps {
  item: SunnahItem;
}

export function SunnahCard({ item }: SunnahCardProps) {
  const colors = useColors();
  const router = useRouter();
  const { toggleDailyPractice } = useWird();

  const isCompletedToday = item.todayCount >= item.targetCount;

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

  return (
    <Pressable
      testID={`sunnah-card-${item.id}`}
      onPress={() => router.push(`/sunnah/${item.id}`)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: isCompletedToday ? accentColor : colors.border,
          borderRadius: colors.radius - 2,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <Pressable
        testID={`check-sunnah-${item.id}`}
        accessibilityLabel={
          isCompletedToday ? 'Completed today' : 'Mark practiced today'
        }
        onPress={handleTogglePractice}
        hitSlop={10}
        style={({ pressed }) => [
          styles.checkCircle,
          {
            backgroundColor: isCompletedToday ? accentColor : 'transparent',
            borderColor: isCompletedToday ? accentColor : colors.brownBorder,
            opacity: pressed ? 0.75 : 1,
          },
        ]}
      >
        {isCompletedToday ? (
          <Feather name="check" size={14} color={colors.primaryForeground} />
        ) : null}
      </Pressable>

      <View style={styles.titleContainer}>
        <Text
          style={[
            styles.title,
            {
              color: isCompletedToday ? colors.mutedForeground : colors.foreground,
            },
          ]}
        >
          {item.title}
        </Text>
      </View>

      <Feather
        name="chevron-right"
        size={17}
        color={colors.mutedForeground}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: 15,
    gap: 13,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    lineHeight: 21,
    fontFamily: 'Inter_500Medium',
  },
});
