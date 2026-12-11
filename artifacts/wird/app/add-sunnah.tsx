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
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import {
  CATEGORIES,
  HadithSource,
  ProgressStage,
  STAGE_META,
  STAGE_ORDER,
  SunnahCategory,
} from '@/data/sunnahs';
import { useWird } from '@/context/WirdContext';

const SOURCES: HadithSource[] = [
  'Sahih al-Bukhari',
  'Sahih Muslim',
  'Bukhari & Muslim',
];

export default function AddSunnahScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addCustomSunnah } = useWird();

  const [title, setTitle] = useState<string>('');
  const [source, setSource] = useState<HadithSource>('Sahih al-Bukhari');
  const [reference, setReference] = useState<string>('');
  const [narrator, setNarrator] = useState<string>('');
  const [category, setCategory] = useState<SunnahCategory>('Dhikr & Prayer');
  const [stage, setStage] = useState<ProgressStage | undefined>(undefined);
  const [arabic, setArabic] = useState<string>('');
  const [translation, setTranslation] = useState<string>('');
  const [howToPractice, setHowToPractice] = useState<string>('');
  const [targetCount, setTargetCount] = useState<string>('1');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleSave = () => {
    if (!title.trim()) {
      setErrorMsg('Please enter a title for the Sunnah.');
      return;
    }
    if (!translation.trim()) {
      setErrorMsg('Please enter the meaning or summary of the Sunnah.');
      return;
    }

    const parsedTarget = Math.max(1, parseInt(targetCount, 10) || 1);

    addCustomSunnah({
      title: title.trim(),
      category,
      source,
      reference: reference.trim() || source,
      narrator: narrator.trim() || 'Authentic narration',
      arabic: arabic.trim() || undefined,
      translation: translation.trim(),
      howToPractice:
        howToPractice.trim() || 'Practice sincerely each day with presence of heart.',
      hadithExcerpt: translation.trim(),
      targetCount: parsedTarget,
      stage,
    });

    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
    }
    router.back();
  };

  const bottomPad = Platform.OS === 'web' ? 48 : Math.max(insets.bottom, 24) + 16;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: 'Add Sunnah to Wird',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.foreground,
          headerShadowVisible: false,
          headerTitleStyle: {
            fontFamily: 'Inter_600SemiBold',
            fontSize: 16,
          },
          headerLeft: () => (
            <Pressable
              onPress={() => router.back()}
              hitSlop={10}
              accessibilityLabel="Close"
            >
              <Feather name="x" size={22} color={colors.foreground} />
            </Pressable>
          ),
          headerRight: () => (
            <Pressable
              testID="save-custom-sunnah"
              onPress={handleSave}
              hitSlop={10}
              accessibilityLabel="Save Sunnah"
            >
              <Feather name="check" size={22} color={colors.primary} />
            </Pressable>
          ),
        }}
      />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {errorMsg ? (
          <View
            style={[
              styles.errorBanner,
              { backgroundColor: colors.brownLight, borderColor: colors.destructive },
            ]}
          >
            <Feather name="alert-circle" size={16} color={colors.destructive} />
            <Text style={[styles.errorText, { color: colors.destructive }]}>
              {errorMsg}
            </Text>
          </View>
        ) : null}

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.brown }]}>
            Sunnah Title *
          </Text>
          <TextInput
            value={title}
            onChangeText={(v) => {
              setTitle(v);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="e.g. Entering the Masjid with the Right Foot"
            placeholderTextColor={colors.mutedForeground}
            style={[
              styles.input,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.brown }]}>
            Authentic Collection
          </Text>
          <View style={styles.chipRow}>
            {SOURCES.map((src) => {
              const active = source === src;
              return (
                <Pressable
                  key={src}
                  onPress={() => setSource(src)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primary : colors.card,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color: active
                          ? colors.primaryForeground
                          : colors.secondaryForeground,
                      },
                    ]}
                  >
                    {src}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.rowFields}>
          <View style={[styles.fieldGroup, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.brown }]}>
              Hadith Number / Ref
            </Text>
            <TextInput
              value={reference}
              onChangeText={setReference}
              placeholder="e.g. Bukhari 426"
              placeholderTextColor={colors.mutedForeground}
              style={[
                styles.input,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
            />
          </View>

          <View style={[styles.fieldGroup, { width: 110 }]}>
            <Text style={[styles.label, { color: colors.brown }]}>
              Daily Target
            </Text>
            <TextInput
              value={targetCount}
              onChangeText={setTargetCount}
              keyboardType="number-pad"
              placeholder="1"
              placeholderTextColor={colors.mutedForeground}
              style={[
                styles.input,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.brown }]}>
            Starting Stage (Optional)
          </Text>
          <View style={styles.chipRow}>
            {STAGE_ORDER.map((s) => {
              const active = stage === s;
              return (
                <Pressable
                  key={s}
                  onPress={() => setStage(active ? undefined : s)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primary : colors.card,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color: active
                          ? colors.primaryForeground
                          : colors.secondaryForeground,
                      },
                    ]}
                  >
                    {STAGE_META[s].label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.brown }]}>Category</Text>
          <View style={styles.chipRow}>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.brown : colors.card,
                      borderColor: active ? colors.brown : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color: active
                          ? colors.primaryForeground
                          : colors.secondaryForeground,
                      },
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.brown }]}>
            Arabic Dhikr / Supplication (Optional)
          </Text>
          <TextInput
            value={arabic}
            onChangeText={setArabic}
            placeholder="Optional Arabic wording..."
            placeholderTextColor={colors.mutedForeground}
            style={[
              styles.input,
              styles.arabicInput,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.brown }]}>
            Meaning / Narration Summary *
          </Text>
          <TextInput
            value={translation}
            onChangeText={(v) => {
              setTranslation(v);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Summarize the authentic narration or translation..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
            style={[
              styles.input,
              styles.multiline,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.brown }]}>
            Narrator (Optional)
          </Text>
          <TextInput
            value={narrator}
            onChangeText={setNarrator}
            placeholder="e.g. Abu Hurayrah (may Allah be pleased with him)"
            placeholderTextColor={colors.mutedForeground}
            style={[
              styles.input,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.brown }]}>
            How to Practice Daily (Optional)
          </Text>
          <TextInput
            value={howToPractice}
            onChangeText={setHowToPractice}
            placeholder="A practical cue for weaving it into your day..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={2}
            style={[
              styles.input,
              styles.multiline,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
          />
        </View>

        <Pressable
          onPress={handleSave}
          style={({ pressed }) => [
            styles.submitButton,
            {
              backgroundColor: colors.primary,
              borderRadius: colors.radius,
              opacity: pressed ? 0.88 : 1,
            },
          ]}
        >
          <Text
            style={[
              styles.submitButtonText,
              { color: colors.primaryForeground },
            ]}
          >
            Add to My Wird
          </Text>
        </Pressable>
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
    paddingTop: 10,
    gap: 16,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    flex: 1,
  },
  fieldGroup: {
    gap: 7,
  },
  rowFields: {
    flexDirection: 'row',
    gap: 12,
  },
  label: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  arabicInput: {
    textAlign: 'right',
    fontSize: 17,
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  submitButton: {
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  submitButtonText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
});
