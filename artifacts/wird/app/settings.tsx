import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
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
  AppLanguage,
  LANGUAGE_OPTIONS,
  REMINDER_TIMES,
  ThemeMode,
  useSettings,
} from '@/context/SettingsContext';

export default function SettingsScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const {
    themeMode,
    language,
    profileName,
    profileIntention,
    notificationsEnabled,
    morningReminder,
    eveningReminder,
    reminderTime,
    setThemeMode,
    setLanguage,
    updateProfile,
    setNotificationsEnabled,
    setMorningReminder,
    setEveningReminder,
    setReminderTime,
  } = useSettings();

  const [nameDraft, setNameDraft] = useState<string>(profileName);
  const [intentionDraft, setIntentionDraft] =
    useState<string>(profileIntention);
  const [profileSaved, setProfileSaved] = useState<boolean>(false);

  const bottomPad = Platform.OS === 'web' ? 48 : Math.max(insets.bottom, 24) + 16;

  const initials = (nameDraft.trim() || 'Wird')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const handleSaveProfile = () => {
    updateProfile(nameDraft.trim(), intentionDraft.trim());
    setProfileSaved(true);
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
    }
    setTimeout(() => setProfileSaved(false), 1800);
  };

  const handleThemeChange = (mode: ThemeMode) => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    setThemeMode(mode);
  };

  const handleLanguageSelect = (code: AppLanguage) => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    setLanguage(code);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: 'Settings',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.foreground,
          headerShadowVisible: false,
          headerTitleStyle: {
            fontFamily: 'Inter_600SemiBold',
            fontSize: 17,
          },
          headerLeft: () => (
            <Pressable
              onPress={() => router.back()}
              hitSlop={10}
              accessibilityLabel="Close settings"
            >
              <Feather name="x" size={22} color={colors.foreground} />
            </Pressable>
          ),
        }}
      />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* 1. Profile Section */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <Feather name="user" size={15} color={colors.primary} />
              <Text style={[styles.sectionLabel, { color: colors.brown }]}>
                Profile
              </Text>
            </View>
            {profileSaved ? (
              <Text style={[styles.savedBadge, { color: colors.primary }]}>
                Saved
              </Text>
            ) : null}
          </View>

          <View style={styles.profileTopRow}>
            <View
              style={[
                styles.avatarCircle,
                { backgroundColor: colors.forestSurface },
              ]}
            >
              <Text
                style={[styles.avatarText, { color: colors.forestForeground }]}
              >
                {initials}
              </Text>
            </View>
            <View style={styles.profileInputs}>
              <TextInput
                value={nameDraft}
                onChangeText={setNameDraft}
                placeholder="Your name"
                placeholderTextColor={colors.mutedForeground}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    color: colors.foreground,
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldHint, { color: colors.mutedForeground }]}>
              Personal Intention
            </Text>
            <TextInput
              value={intentionDraft}
              onChangeText={setIntentionDraft}
              placeholder="Write your daily spiritual intention..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              style={[
                styles.input,
                styles.intentionInput,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
            />
          </View>

          <Pressable
            onPress={handleSaveProfile}
            style={({ pressed }) => [
              styles.saveProfileBtn,
              {
                backgroundColor: colors.primary,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.saveProfileText,
                { color: colors.primaryForeground },
              ]}
            >
              Save Profile
            </Text>
          </Pressable>
        </View>

        {/* 2. Appearance (Light Mode / Dark Mode) */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <View style={styles.sectionTitleGroup}>
            <Feather
              name={themeMode === 'dark' ? 'moon' : 'sun'}
              size={15}
              color={colors.primary}
            />
            <Text style={[styles.sectionLabel, { color: colors.brown }]}>
              Appearance
            </Text>
          </View>

          <View style={styles.themeRow}>
            <Pressable
              testID="theme-light-button"
              onPress={() => handleThemeChange('light')}
              style={({ pressed }) => [
                styles.themeOption,
                {
                  backgroundColor:
                    themeMode === 'light' ? colors.accent : colors.muted,
                  borderColor:
                    themeMode === 'light' ? colors.primary : colors.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Feather
                name="sun"
                size={20}
                color={
                  themeMode === 'light'
                    ? colors.primary
                    : colors.mutedForeground
                }
              />
              <Text
                style={[
                  styles.themeOptionTitle,
                  {
                    color:
                      themeMode === 'light'
                        ? colors.accentForeground
                        : colors.foreground,
                  },
                ]}
              >
                Light Mode
              </Text>
              <Text
                style={[
                  styles.themeOptionSub,
                  { color: colors.mutedForeground },
                ]}
              >
                Warm beige & green
              </Text>
            </Pressable>

            <Pressable
              testID="theme-dark-button"
              onPress={() => handleThemeChange('dark')}
              style={({ pressed }) => [
                styles.themeOption,
                {
                  backgroundColor:
                    themeMode === 'dark' ? colors.accent : colors.muted,
                  borderColor:
                    themeMode === 'dark' ? colors.primary : colors.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Feather
                name="moon"
                size={20}
                color={
                  themeMode === 'dark'
                    ? colors.primary
                    : colors.mutedForeground
                }
              />
              <Text
                style={[
                  styles.themeOptionTitle,
                  {
                    color:
                      themeMode === 'dark'
                        ? colors.accentForeground
                        : colors.foreground,
                  },
                ]}
              >
                Dark Mode
              </Text>
              <Text
                style={[
                  styles.themeOptionSub,
                  { color: colors.mutedForeground },
                ]}
              >
                Deep forest night
              </Text>
            </Pressable>
          </View>
        </View>

        {/* 3. Language Options */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <View style={styles.sectionTitleGroup}>
            <Feather name="globe" size={15} color={colors.primary} />
            <Text style={[styles.sectionLabel, { color: colors.brown }]}>
              Language
            </Text>
          </View>

          <View style={styles.languageList}>
            {LANGUAGE_OPTIONS.map((opt, idx) => {
              const selected = language === opt.code;
              const isLast = idx === LANGUAGE_OPTIONS.length - 1;
              return (
                <Pressable
                  key={opt.code}
                  testID={`lang-${opt.code}`}
                  onPress={() => handleLanguageSelect(opt.code)}
                  style={({ pressed }) => [
                    styles.languageRow,
                    !isLast && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.border,
                    },
                    { opacity: pressed ? 0.75 : 1 },
                  ]}
                >
                  <View style={styles.languageLabels}>
                    <Text
                      style={[
                        styles.languageNative,
                        { color: colors.foreground },
                      ]}
                    >
                      {opt.nativeLabel}
                    </Text>
                    {opt.nativeLabel !== opt.label ? (
                      <Text
                        style={[
                          styles.languageEnglish,
                          { color: colors.mutedForeground },
                        ]}
                      >
                        {opt.label}
                      </Text>
                    ) : null}
                  </View>

                  {selected ? (
                    <View
                      style={[
                        styles.selectedCheck,
                        { backgroundColor: colors.primary },
                      ]}
                    >
                      <Feather
                        name="check"
                        size={13}
                        color={colors.primaryForeground}
                      />
                    </View>
                  ) : (
                    <View
                      style={[
                        styles.unselectedCircle,
                        { borderColor: colors.border },
                      ]}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 4. Notifications */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <View style={styles.sectionTitleGroup}>
            <Feather name="bell" size={15} color={colors.primary} />
            <Text style={[styles.sectionLabel, { color: colors.brown }]}>
              Notifications
            </Text>
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleTextCol}>
              <Text style={[styles.toggleTitle, { color: colors.foreground }]}>
                Daily Wird Reminders
              </Text>
              <Text
                style={[styles.toggleSub, { color: colors.mutedForeground }]}
              >
                Gentle reminders to keep your daily Sunnahs
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.secondary, true: colors.primary }}
              thumbColor={colors.primaryForeground}
            />
          </View>

          {notificationsEnabled ? (
            <>
              <View
                style={[
                  styles.hairline,
                  { backgroundColor: colors.border },
                ]}
              />

              <View style={styles.toggleRow}>
                <View style={styles.toggleTextCol}>
                  <Text
                    style={[styles.toggleTitle, { color: colors.foreground }]}
                  >
                    Morning Adhkar
                  </Text>
                  <Text
                    style={[styles.toggleSub, { color: colors.mutedForeground }]}
                  >
                    Waking, Fajr Sunnah, and morning dhikr
                  </Text>
                </View>
                <Switch
                  value={morningReminder}
                  onValueChange={setMorningReminder}
                  trackColor={{ false: colors.secondary, true: colors.primary }}
                  thumbColor={colors.primaryForeground}
                />
              </View>

              <View
                style={[
                  styles.hairline,
                  { backgroundColor: colors.border },
                ]}
              />

              <View style={styles.toggleRow}>
                <View style={styles.toggleTextCol}>
                  <Text
                    style={[styles.toggleTitle, { color: colors.foreground }]}
                  >
                    Evening & Sleep Sunnahs
                  </Text>
                  <Text
                    style={[styles.toggleSub, { color: colors.mutedForeground }]}
                  >
                    Ayat al-Kursi, Three Quls, and Tasbih Fatimah
                  </Text>
                </View>
                <Switch
                  value={eveningReminder}
                  onValueChange={setEveningReminder}
                  trackColor={{ false: colors.secondary, true: colors.primary }}
                  thumbColor={colors.primaryForeground}
                />
              </View>

              <View
                style={[
                  styles.hairline,
                  { backgroundColor: colors.border },
                ]}
              />

              <View style={styles.fieldGroup}>
                <Text
                  style={[styles.fieldHint, { color: colors.mutedForeground }]}
                >
                  Preferred Reminder Time
                </Text>
                <View style={styles.timeRow}>
                  {REMINDER_TIMES.map((time) => {
                    const active = reminderTime === time;
                    return (
                      <Pressable
                        key={time}
                        onPress={() => setReminderTime(time)}
                        style={[
                          styles.timeChip,
                          {
                            backgroundColor: active
                              ? colors.primary
                              : colors.muted,
                            borderColor: active
                              ? colors.primary
                              : colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.timeChipText,
                            {
                              color: active
                                ? colors.primaryForeground
                                : colors.secondaryForeground,
                            },
                          ]}
                        >
                          {time}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </>
          ) : null}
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
    paddingTop: 10,
    gap: 14,
  },
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  savedBadge: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  profileInputs: {
    flex: 1,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldHint: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  intentionInput: {
    minHeight: 62,
    textAlignVertical: 'top',
  },
  saveProfileBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
  },
  saveProfileText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  themeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeOption: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 14,
    gap: 5,
    alignItems: 'flex-start',
  },
  themeOptionTitle: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 4,
  },
  themeOptionSub: {
    fontSize: 11.5,
    fontFamily: 'Inter_400Regular',
  },
  languageList: {
    gap: 0,
  },
  languageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
  },
  languageLabels: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  languageNative: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
  },
  languageEnglish: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  selectedCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unselectedCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  toggleTextCol: {
    flex: 1,
    gap: 2,
  },
  toggleTitle: {
    fontSize: 14.5,
    fontFamily: 'Inter_600SemiBold',
  },
  toggleSub: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  hairline: {
    height: StyleSheet.hairlineWidth,
  },
  timeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  timeChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  timeChipText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
});
