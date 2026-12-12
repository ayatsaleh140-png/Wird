import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import { useWird } from '@/context/WirdContext';
import {
  ContactType,
  RestoreResponse,
  restoreWirdProfile,
  syncWirdProfile,
} from '@/lib/syncApi';

function validateContact(type: ContactType, value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return type === 'email'
      ? 'Please enter your email address.'
      : 'Please enter your phone number.';
  }
  if (type === 'email') {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    return emailOk ? null : 'Please enter a valid email address.';
  }
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 ? null : 'Please enter a valid phone number.';
}

function formatSyncedTime(iso?: string): string {
  if (!iso) return 'Just now';
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return 'Synced';
  }
}

export default function SettingsScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const {
    themeMode,
    language,
    profileName,
    profileIntention,
    contactType,
    contactValue,
    lastSyncedAt,
    notificationsEnabled,
    morningReminder,
    eveningReminder,
    reminderTime,
    setThemeMode,
    setLanguage,
    updateProfile,
    connectContact,
    disconnectContact,
    setLastSyncedAt,
    applyRestoredSettings,
    setNotificationsEnabled,
    setMorningReminder,
    setEveningReminder,
    setReminderTime,
  } = useSettings();

  const { sunnahs, dailyHistory, restoreSnapshot } = useWird();

  const [nameDraft, setNameDraft] = useState<string>(profileName);
  const [intentionDraft, setIntentionDraft] =
    useState<string>(profileIntention);
  const [selectedContactType, setSelectedContactType] = useState<ContactType>(
    contactType ?? 'email',
  );
  const [contactDraft, setContactDraft] = useState<string>(contactValue ?? '');
  const [syncBusy, setSyncBusy] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string>('');
  const [syncMessage, setSyncMessage] = useState<string>('');
  const [pendingRestore, setPendingRestore] = useState<RestoreResponse | null>(
    null,
  );

  const bottomPad = Platform.OS === 'web' ? 48 : Math.max(insets.bottom, 24) + 16;

  const isConnected = Boolean(contactType && contactValue);

  const initials = (nameDraft.trim() || 'Wird')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const handleBackToDaily = () => {
    router.replace('/(tabs)');
  };

  const performCloudSync = async (
    type: ContactType,
    value: string,
    name: string,
    intention: string,
  ) => {
    const res = await syncWirdProfile({
      contactType: type,
      contactValue: value.trim(),
      profileName: name.trim(),
      profileIntention: intention.trim(),
      wirdData: {
        sunnahs,
        dailyHistory,
        settings: {
          themeMode,
          language,
          notificationsEnabled,
          morningReminder,
          eveningReminder,
          reminderTime,
        },
      },
    });
    connectContact(type, value.trim(), res.syncedAt);
    setLastSyncedAt(res.syncedAt);
    setPendingRestore(null);
    setSyncMessage('Profile connected and data backed up.');
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
    }
  };

  const handleConnectAndSave = async () => {
    setSyncError('');
    setSyncMessage('');
    updateProfile(nameDraft.trim(), intentionDraft.trim());

    const validationError = validateContact(selectedContactType, contactDraft);
    if (validationError) {
      setSyncError(validationError);
      return;
    }

    setSyncBusy(true);
    try {
      const existing = await restoreWirdProfile(
        selectedContactType,
        contactDraft.trim(),
      );
      if (existing.found && existing.wirdData?.sunnahs) {
        setPendingRestore(existing);
      } else {
        await performCloudSync(
          selectedContactType,
          contactDraft.trim(),
          nameDraft,
          intentionDraft,
        );
      }
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Unable to connect right now.',
      );
    } finally {
      setSyncBusy(false);
    }
  };

  const handleApplyRestoredBackup = (backup: RestoreResponse) => {
    if (backup.wirdData?.sunnahs) {
      restoreSnapshot(
        backup.wirdData.sunnahs,
        backup.wirdData.dailyHistory ?? {},
      );
    }
    const restoredName = backup.profileName ?? nameDraft;
    const restoredIntention = backup.profileIntention ?? intentionDraft;
    setNameDraft(restoredName);
    setIntentionDraft(restoredIntention);
    updateProfile(restoredName, restoredIntention);

    if (backup.wirdData?.settings) {
      const s = backup.wirdData.settings;
      applyRestoredSettings({
        ...(s.themeMode === 'light' || s.themeMode === 'dark'
          ? { themeMode: s.themeMode }
          : {}),
        ...(typeof s.language === 'string'
          ? { language: s.language as AppLanguage }
          : {}),
        ...(typeof s.notificationsEnabled === 'boolean'
          ? { notificationsEnabled: s.notificationsEnabled }
          : {}),
        ...(typeof s.morningReminder === 'boolean'
          ? { morningReminder: s.morningReminder }
          : {}),
        ...(typeof s.eveningReminder === 'boolean'
          ? { eveningReminder: s.eveningReminder }
          : {}),
        ...(typeof s.reminderTime === 'string'
          ? { reminderTime: s.reminderTime }
          : {}),
      });
    }

    connectContact(
      backup.contactType ?? selectedContactType,
      backup.contactValue ?? contactDraft.trim(),
      backup.updatedAt,
    );
    setPendingRestore(null);
    setSyncMessage('Your saved Wird data has been restored.');
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
    }
  };

  const handleSyncNow = async () => {
    if (!contactType || !contactValue) return;
    setSyncError('');
    setSyncMessage('');
    updateProfile(nameDraft.trim(), intentionDraft.trim());
    setSyncBusy(true);
    try {
      await performCloudSync(
        contactType,
        contactValue,
        nameDraft,
        intentionDraft,
      );
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Unable to sync right now.',
      );
    } finally {
      setSyncBusy(false);
    }
  };

  const handleRestoreNow = async () => {
    if (!contactType || !contactValue) return;
    setSyncError('');
    setSyncMessage('');
    setSyncBusy(true);
    try {
      const existing = await restoreWirdProfile(contactType, contactValue);
      if (existing.found) {
        handleApplyRestoredBackup(existing);
      } else {
        setSyncError('No saved backup found yet for this contact.');
      }
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Unable to restore right now.',
      );
    } finally {
      setSyncBusy(false);
    }
  };

  const handleDisconnect = () => {
    disconnectContact();
    setPendingRestore(null);
    setSyncMessage('');
    setSyncError('');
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
              testID="settings-back-daily"
              onPress={handleBackToDaily}
              hitSlop={10}
              accessibilityLabel="Back to Daily Wird"
              style={({ pressed }) => [
                styles.backBtn,
                { opacity: pressed ? 0.65 : 1 },
              ]}
            >
              <Feather name="arrow-left" size={20} color={colors.primary} />
              <Text style={[styles.backBtnText, { color: colors.primary }]}>
                Daily Wird
              </Text>
            </Pressable>
          ),
        }}
      />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* 1. Profile & Cloud Data Backup */}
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
                Profile & Backup
              </Text>
            </View>
            {isConnected ? (
              <View
                style={[styles.syncedPill, { backgroundColor: colors.accent }]}
              >
                <Feather
                  name="check-circle"
                  size={12}
                  color={colors.primary}
                />
                <Text
                  style={[styles.syncedPillText, { color: colors.primary }]}
                >
                  Backed Up
                </Text>
              </View>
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

          <View style={[styles.hairline, { backgroundColor: colors.border }]} />

          {/* Connect Email or Phone Number */}
          {isConnected ? (
            <View style={styles.connectedBox}>
              <View style={styles.connectedRow}>
                <Feather
                  name={contactType === 'email' ? 'mail' : 'phone'}
                  size={16}
                  color={colors.primary}
                />
                <View style={styles.connectedInfo}>
                  <Text
                    style={[
                      styles.connectedValue,
                      { color: colors.foreground },
                    ]}
                  >
                    {contactValue}
                  </Text>
                  <Text
                    style={[
                      styles.connectedMeta,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    Last saved · {formatSyncedTime(lastSyncedAt)}
                  </Text>
                </View>
              </View>

              <View style={styles.connectedActions}>
                <Pressable
                  onPress={handleSyncNow}
                  disabled={syncBusy}
                  style={({ pressed }) => [
                    styles.actionBtnPrimary,
                    {
                      backgroundColor: colors.primary,
                      opacity: pressed || syncBusy ? 0.75 : 1,
                    },
                  ]}
                >
                  {syncBusy ? (
                    <ActivityIndicator
                      size="small"
                      color={colors.primaryForeground}
                    />
                  ) : (
                    <Text
                      style={[
                        styles.actionBtnPrimaryText,
                        { color: colors.primaryForeground },
                      ]}
                    >
                      Save & Sync Now
                    </Text>
                  )}
                </Pressable>

                <Pressable
                  onPress={handleRestoreNow}
                  disabled={syncBusy}
                  style={({ pressed }) => [
                    styles.actionBtnSecondary,
                    {
                      backgroundColor: colors.secondary,
                      opacity: pressed || syncBusy ? 0.75 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.actionBtnSecondaryText,
                      { color: colors.secondaryForeground },
                    ]}
                  >
                    Restore
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleDisconnect}
                  disabled={syncBusy}
                  hitSlop={6}
                  style={({ pressed }) => [
                    styles.disconnectBtn,
                    { opacity: pressed ? 0.6 : 1 },
                  ]}
                >
                  <Text
                    style={[
                      styles.disconnectText,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    Change
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.connectForm}>
              <Text
                style={[styles.fieldHint, { color: colors.mutedForeground }]}
              >
                Connect your email or phone number to keep your Wird progress
                backed up
              </Text>

              <View style={styles.contactTypeRow}>
                {(
                  [
                    { key: 'email', label: 'Email', icon: 'mail' },
                    { key: 'phone', label: 'Phone Number', icon: 'phone' },
                  ] as const
                ).map((opt) => {
                  const active = selectedContactType === opt.key;
                  return (
                    <Pressable
                      key={opt.key}
                      onPress={() => {
                        setSelectedContactType(opt.key);
                        setSyncError('');
                        setPendingRestore(null);
                      }}
                      style={[
                        styles.contactTypeTab,
                        {
                          backgroundColor: active
                            ? colors.accent
                            : colors.muted,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Feather
                        name={opt.icon}
                        size={14}
                        color={
                          active ? colors.primary : colors.mutedForeground
                        }
                      />
                      <Text
                        style={[
                          styles.contactTypeText,
                          {
                            color: active
                              ? colors.accentForeground
                              : colors.secondaryForeground,
                          },
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <TextInput
                testID="profile-contact-input"
                value={contactDraft}
                onChangeText={(v) => {
                  setContactDraft(v);
                  if (syncError) setSyncError('');
                  if (pendingRestore) setPendingRestore(null);
                }}
                placeholder={
                  selectedContactType === 'email'
                    ? 'name@example.com'
                    : '+1 (555) 123-4567'
                }
                placeholderTextColor={colors.mutedForeground}
                keyboardType={
                  selectedContactType === 'email'
                    ? 'email-address'
                    : 'phone-pad'
                }
                autoCapitalize="none"
                autoCorrect={false}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    color: colors.foreground,
                  },
                ]}
              />

              {pendingRestore ? (
                <View
                  style={[
                    styles.restoreBanner,
                    {
                      backgroundColor: colors.accent,
                      borderColor: colors.primary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.restoreBannerTitle,
                      { color: colors.accentForeground },
                    ]}
                  >
                    Saved Wird backup found
                  </Text>
                  <Text
                    style={[
                      styles.restoreBannerSub,
                      { color: colors.foreground },
                    ]}
                  >
                    Would you like to restore your previous progress or save
                    this device instead?
                  </Text>
                  <View style={styles.restoreBannerActions}>
                    <Pressable
                      onPress={() => handleApplyRestoredBackup(pendingRestore)}
                      style={[
                        styles.actionBtnPrimary,
                        { backgroundColor: colors.primary },
                      ]}
                    >
                      <Text
                        style={[
                          styles.actionBtnPrimaryText,
                          { color: colors.primaryForeground },
                        ]}
                      >
                        Restore Data
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() =>
                        performCloudSync(
                          selectedContactType,
                          contactDraft.trim(),
                          nameDraft,
                          intentionDraft,
                        )
                      }
                      style={[
                        styles.actionBtnSecondary,
                        { backgroundColor: colors.card },
                      ]}
                    >
                      <Text
                        style={[
                          styles.actionBtnSecondaryText,
                          { color: colors.foreground },
                        ]}
                      >
                        Save This Device
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <Pressable
                  testID="connect-profile-button"
                  onPress={handleConnectAndSave}
                  disabled={syncBusy}
                  style={({ pressed }) => [
                    styles.connectSubmitBtn,
                    {
                      backgroundColor: colors.primary,
                      opacity: pressed || syncBusy ? 0.8 : 1,
                    },
                  ]}
                >
                  {syncBusy ? (
                    <ActivityIndicator
                      size="small"
                      color={colors.primaryForeground}
                    />
                  ) : (
                    <>
                      <Feather
                        name="cloud"
                        size={15}
                        color={colors.primaryForeground}
                      />
                      <Text
                        style={[
                          styles.connectSubmitText,
                          { color: colors.primaryForeground },
                        ]}
                      >
                        Connect & Keep My Data
                      </Text>
                    </>
                  )}
                </Pressable>
              )}
            </View>
          )}

          {syncError ? (
            <Text style={[styles.errorText, { color: colors.destructive }]}>
              {syncError}
            </Text>
          ) : null}

          {syncMessage ? (
            <Text style={[styles.successText, { color: colors.primary }]}>
              {syncMessage}
            </Text>
          ) : null}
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
                style={[styles.hairline, { backgroundColor: colors.border }]}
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
                style={[styles.hairline, { backgroundColor: colors.border }]}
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
                style={[styles.hairline, { backgroundColor: colors.border }]}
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
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingRight: 8,
  },
  backBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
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
  syncedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  syncedPillText: {
    fontSize: 11,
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
    lineHeight: 17,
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
    minHeight: 58,
    textAlignVertical: 'top',
  },
  connectForm: {
    gap: 10,
  },
  contactTypeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  contactTypeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  contactTypeText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  connectSubmitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  connectSubmitText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  connectedBox: {
    gap: 12,
  },
  connectedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  connectedInfo: {
    flex: 1,
    gap: 2,
  },
  connectedValue: {
    fontSize: 14.5,
    fontFamily: 'Inter_600SemiBold',
  },
  connectedMeta: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  connectedActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtnPrimary: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  actionBtnPrimaryText: {
    fontSize: 12.5,
    fontFamily: 'Inter_600SemiBold',
  },
  actionBtnSecondary: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
  },
  actionBtnSecondaryText: {
    fontSize: 12.5,
    fontFamily: 'Inter_600SemiBold',
  },
  disconnectBtn: {
    marginLeft: 'auto',
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  disconnectText: {
    fontSize: 12.5,
    fontFamily: 'Inter_500Medium',
  },
  restoreBanner: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  restoreBannerTitle: {
    fontSize: 13.5,
    fontFamily: 'Inter_700Bold',
  },
  restoreBannerSub: {
    fontSize: 12.5,
    lineHeight: 18,
    fontFamily: 'Inter_400Regular',
  },
  restoreBannerActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  errorText: {
    fontSize: 12.5,
    fontFamily: 'Inter_500Medium',
  },
  successText: {
    fontSize: 12.5,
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
