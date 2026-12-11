import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import {
  ProgressStage,
  QURAN_3_31,
  STAGE_META,
  STAGE_ORDER,
} from '@/data/sunnahs';
import { getSunnahImage } from '@/data/categoryImages';
import { useWird } from '@/context/WirdContext';

export default function SunnahDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const {
    getSunnahById,
    setSunnahStage,
    incrementTodayCount,
    resetTodayCount,
    updateNote,
    deleteCustomSunnah,
  } = useWird();

  const item = id ? getSunnahById(id) : undefined;
  const [noteDraft, setNoteDraft] = useState<string>(item?.note ?? '');
  const [noteSaved, setNoteSaved] = useState<boolean>(false);

  if (!item) {
    return (
      <View
        style={[
          styles.notFound,
          { backgroundColor: colors.background },
        ]}
      >
        <Feather name="book-open" size={28} color={colors.brown} />
        <Text style={[styles.notFoundTitle, { color: colors.foreground }]}>
          Sunnah not found
        </Text>
        <Pressable
          onPress={() => router.back()}
          style={[styles.backPill, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.backPillText, { color: colors.primaryForeground }]}>
            Return to Wird
          </Text>
        </Pressable>
      </View>
    );
  }

  const isCompletedToday = item.todayCount >= item.targetCount;
  const progressPct = Math.min(
    100,
    Math.round((item.todayCount / Math.max(1, item.targetCount)) * 100),
  );

  const handleTapCounter = () => {
    if (Platform.OS !== 'web') {
      const next = item.todayCount + 1;
      if (next === item.targetCount) {
        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        ).catch(() => {});
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
    }
    incrementTodayCount(item.id, 1);
  };

  const handleResetCounter = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    resetTodayCount(item.id);
  };

  const handleStageSelect = (stage: ProgressStage) => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    // Toggle off back to unclicked if tapping the already-selected stage
    setSunnahStage(item.id, item.stage === stage ? undefined : stage);
  };

  const handleSaveNote = () => {
    updateNote(item.id, noteDraft.trim());
    setNoteSaved(true);
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
    }
    setTimeout(() => setNoteSaved(false), 1800);
  };

  const handleDeleteCustom = () => {
    deleteCustomSunnah(item.id);
    router.back();
  };

  const bottomPad = Platform.OS === 'web' ? 48 : Math.max(insets.bottom, 24) + 16;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: item.category,
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.foreground,
          headerShadowVisible: false,
          headerTitleStyle: {
            fontFamily: 'Inter_600SemiBold',
            fontSize: 16,
          },
          headerRight: item.isCustom
            ? () => (
                <Pressable
                  onPress={handleDeleteCustom}
                  hitSlop={10}
                  accessibilityLabel="Delete custom Sunnah"
                >
                  <Feather name="trash-2" size={19} color={colors.destructive} />
                </Pressable>
              )
            : undefined,
        }}
      />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Category Illustration Banner */}
        <Image
          source={getSunnahImage(item)}
          style={[
            styles.heroImage,
            {
              backgroundColor: colors.secondary,
              borderRadius: colors.radius,
            },
          ]}
          contentFit="cover"
          transition={200}
        />

        {/* Source & Title */}
        <View style={styles.headerBlock}>
          <View style={styles.badgesRow}>
            <View
              style={[
                styles.sourcePill,
                { backgroundColor: colors.brownLight },
              ]}
            >
              <Feather name="book" size={12} color={colors.brown} />
              <Text style={[styles.sourcePillText, { color: colors.brown }]}>
                {item.reference}
              </Text>
            </View>
            {item.totalPractices > 0 ? (
              <View
                style={[
                  styles.practicePill,
                  { backgroundColor: colors.accent },
                ]}
              >
                <Text
                  style={[
                    styles.practicePillText,
                    { color: colors.accentForeground },
                  ]}
                >
                  {item.totalPractices} completed
                </Text>
              </View>
            ) : null}
          </View>

          <Text style={[styles.title, { color: colors.foreground }]}>
            {item.title}
          </Text>
          <Text style={[styles.narrator, { color: colors.mutedForeground }]}>
            Narrated by {item.narrator}
          </Text>
        </View>

        {/* Arabic Dhikr / Supplication Card */}
        {item.arabic ? (
          <View
            style={[
              styles.dhikrCard,
              {
                backgroundColor: colors.forestSurface,
                borderRadius: colors.radius,
              },
            ]}
          >
            <Text style={[styles.dhikrArabic, { color: colors.forestForeground }]}>
              {item.arabic}
            </Text>
            {item.transliteration ? (
              <Text
                style={[
                  styles.dhikrTranslit,
                  { color: colors.forestMuted },
                ]}
              >
                {item.transliteration}
              </Text>
            ) : null}
            <View
              style={[
                styles.dhikrDivider,
                { backgroundColor: colors.sage },
              ]}
            />
            <Text style={[styles.dhikrTranslation, { color: colors.forestForeground }]}>
              {item.translation}
            </Text>
          </View>
        ) : (
          <View
            style={[
              styles.infoCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <Text style={[styles.sectionLabel, { color: colors.brown }]}>
              Meaning & Essence
            </Text>
            <Text style={[styles.bodyText, { color: colors.foreground }]}>
              {item.translation}
            </Text>
          </View>
        )}

        {/* Interactive Daily Wird / Dhikr Counter */}
        <View
          style={[
            styles.counterCard,
            {
              backgroundColor: colors.card,
              borderColor: isCompletedToday ? colors.primary : colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <View style={styles.counterHeader}>
            <View>
              <Text style={[styles.sectionLabel, { color: colors.primary }]}>
                Daily Devotion Counter
              </Text>
              <Text style={[styles.counterSub, { color: colors.mutedForeground }]}>
                {isCompletedToday
                  ? 'Daily goal fulfilled — alhamdulillah'
                  : `Tap to log your daily practice (${item.targetCount}x target)`}
              </Text>
            </View>
            {item.todayCount > 0 ? (
              <Pressable
                onPress={handleResetCounter}
                hitSlop={10}
                accessibilityLabel="Reset today's count"
              >
                <Feather
                  name="rotate-ccw"
                  size={18}
                  color={colors.mutedForeground}
                />
              </Pressable>
            ) : null}
          </View>

          <View style={styles.counterBody}>
            <Text style={[styles.counterNumber, { color: colors.foreground }]}>
              {item.todayCount}
              <Text
                style={[
                  styles.counterTarget,
                  { color: colors.mutedForeground },
                ]}
              >
                {' '}
                / {item.targetCount}
              </Text>
            </Text>

            <Pressable
              testID="dhikr-tap-button"
              onPress={handleTapCounter}
              style={({ pressed }) => [
                styles.tapButton,
                {
                  backgroundColor: isCompletedToday
                    ? colors.sage
                    : colors.primary,
                  transform: [{ scale: pressed ? 0.96 : 1 }],
                },
              ]}
            >
              <Feather
                name={isCompletedToday ? 'check' : 'plus'}
                size={22}
                color={colors.primaryForeground}
              />
              <Text
                style={[
                  styles.tapButtonText,
                  { color: colors.primaryForeground },
                ]}
              >
                {item.targetCount === 1
                  ? isCompletedToday
                    ? 'Practiced Today'
                    : 'Mark Practiced'
                  : 'Count'}
              </Text>
            </Pressable>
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
                  width: `${progressPct}%`,
                  backgroundColor: colors.primary,
                },
              ]}
            />
          </View>
        </View>

        {/* Progress Stage Selector */}
        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Text style={[styles.sectionLabel, { color: colors.brown }]}>
            Progress Stage
          </Text>
          <View style={styles.stageGrid}>
            {STAGE_ORDER.map((stageKey) => {
              const meta = STAGE_META[stageKey];
              const isSelected = item.stage === stageKey;
              return (
                <Pressable
                  key={stageKey}
                  testID={`stage-option-${stageKey}`}
                  onPress={() => handleStageSelect(stageKey)}
                  style={({ pressed }) => [
                    styles.stageOption,
                    {
                      backgroundColor: isSelected
                        ? colors.primary
                        : colors.muted,
                      borderColor: isSelected ? colors.primary : colors.border,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <Feather
                    name={meta.icon}
                    size={15}
                    color={
                      isSelected
                        ? colors.primaryForeground
                        : colors.secondaryForeground
                    }
                  />
                  <Text
                    style={[
                      styles.stageOptionText,
                      {
                        color: isSelected
                          ? colors.primaryForeground
                          : colors.secondaryForeground,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {meta.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Authentic Narration */}
        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Text style={[styles.sectionLabel, { color: colors.brown }]}>
            Authentic Narration
          </Text>
          <Text style={[styles.hadithText, { color: colors.foreground }]}>
            {item.hadithExcerpt}
          </Text>
          <Text style={[styles.hadithCitation, { color: colors.brown }]}>
            {item.reference}
          </Text>
        </View>

        {/* How to Practice */}
        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Text style={[styles.sectionLabel, { color: colors.primary }]}>
            How to Practice Daily
          </Text>
          <Text style={[styles.bodyText, { color: colors.foreground }]}>
            {item.howToPractice}
          </Text>
        </View>

        {/* Personal Reflection Note */}
        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <View style={styles.noteHeader}>
            <Text style={[styles.sectionLabel, { color: colors.brown }]}>
              Personal Reflection
            </Text>
            {noteSaved ? (
              <Text style={[styles.savedLabel, { color: colors.primary }]}>
                Saved
              </Text>
            ) : null}
          </View>
          <TextInput
            value={noteDraft}
            onChangeText={setNoteDraft}
            placeholder="Write a personal intention, reminder, or reflection..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
            style={[
              styles.noteInput,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
          />
          <Pressable
            onPress={handleSaveNote}
            style={({ pressed }) => [
              styles.saveNoteButton,
              {
                backgroundColor: colors.secondary,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.saveNoteText,
                { color: colors.secondaryForeground },
              ]}
            >
              Save Reflection
            </Text>
          </Pressable>
        </View>

        {/* Closing Qur'an 3:31 Footer */}
        <View style={styles.footerVerse}>
          <Text style={[styles.footerVerseText, { color: colors.mutedForeground }]}>
            {QURAN_3_31.english} — {QURAN_3_31.reference}
          </Text>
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
    paddingTop: 8,
    gap: 14,
  },
  heroImage: {
    width: '100%',
    height: 164,
  },
  headerBlock: {
    gap: 8,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sourcePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  sourcePillText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  practicePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  practicePillText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  title: {
    fontSize: 23,
    lineHeight: 30,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.4,
  },
  narrator: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  dhikrCard: {
    padding: 18,
    gap: 12,
  },
  dhikrArabic: {
    fontSize: 22,
    lineHeight: 36,
    textAlign: 'right',
    fontFamily: 'Inter_500Medium',
  },
  dhikrTranslit: {
    fontSize: 13,
    lineHeight: 20,
    fontFamily: 'Inter_500Medium',
    fontStyle: 'italic',
  },
  dhikrDivider: {
    height: 1,
    opacity: 0.45,
  },
  dhikrTranslation: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: 'Inter_400Regular',
  },
  counterCard: {
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  counterHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  counterSub: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  counterBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  counterNumber: {
    fontSize: 34,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -1,
  },
  counterTarget: {
    fontSize: 18,
    fontFamily: 'Inter_500Medium',
  },
  tapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 999,
  },
  tapButtonText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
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
  infoCard: {
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  stageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    minWidth: '47%',
    flexGrow: 1,
  },
  stageOptionText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  hadithText: {
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'Inter_400Regular',
  },
  hadithCitation: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: 'Inter_400Regular',
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  savedLabel: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 84,
    textAlignVertical: 'top',
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  saveNoteButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
  },
  saveNoteText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  footerVerse: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  footerVerseText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  notFoundTitle: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
  },
  backPill: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  backPillText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
});
