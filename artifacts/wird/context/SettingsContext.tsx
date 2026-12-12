import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ContactType } from '@/lib/syncApi';

const SETTINGS_STORAGE_KEY = '@wird_settings_v1';

export type ThemeMode = 'light' | 'dark';

export type AppLanguage = 'en' | 'ar' | 'fr' | 'ur' | 'id' | 'tr';

export interface LanguageOption {
  code: AppLanguage;
  label: string;
  nativeLabel: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية' },
  { code: 'fr', label: 'French', nativeLabel: 'Français' },
  { code: 'ur', label: 'Urdu', nativeLabel: 'اردو' },
  { code: 'id', label: 'Indonesian', nativeLabel: 'Bahasa Indonesia' },
  { code: 'tr', label: 'Turkish', nativeLabel: 'Türkçe' },
];

export const REMINDER_TIMES = ['6:00 AM', '7:30 AM', '12:30 PM', '8:30 PM'];

export interface WirdSettings {
  themeMode: ThemeMode;
  language: AppLanguage;
  profileName: string;
  profileIntention: string;
  contactType?: ContactType;
  contactValue?: string;
  lastSyncedAt?: string;
  notificationsEnabled: boolean;
  morningReminder: boolean;
  eveningReminder: boolean;
  reminderTime: string;
}

const DEFAULT_SETTINGS: WirdSettings = {
  themeMode: 'light',
  language: 'en',
  profileName: '',
  profileIntention: 'Following the Prophetic Sunnah with steadiness',
  notificationsEnabled: true,
  morningReminder: true,
  eveningReminder: true,
  reminderTime: '7:30 AM',
};

interface SettingsContextValue extends WirdSettings {
  setThemeMode: (mode: ThemeMode) => void;
  setLanguage: (lang: AppLanguage) => void;
  updateProfile: (name: string, intention: string) => void;
  connectContact: (
    contactType: ContactType,
    contactValue: string,
    syncedAt?: string,
  ) => void;
  disconnectContact: () => void;
  setLastSyncedAt: (syncedAt: string) => void;
  applyRestoredSettings: (patch: Partial<WirdSettings>) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setMorningReminder: (enabled: boolean) => void;
  setEveningReminder: (enabled: boolean) => void;
  setReminderTime: (time: string) => void;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(
  undefined,
);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<WirdSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(SETTINGS_STORAGE_KEY)
      .then((raw) => {
        if (raw && active) {
          const parsed = JSON.parse(raw) as Partial<WirdSettings>;
          setSettings((prev) => ({ ...prev, ...parsed }));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const patchSettings = useCallback((patch: Partial<WirdSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next)).catch(
        () => {},
      );
      return next;
    });
  }, []);

  const setThemeMode = useCallback(
    (themeMode: ThemeMode) => patchSettings({ themeMode }),
    [patchSettings],
  );

  const setLanguage = useCallback(
    (language: AppLanguage) => patchSettings({ language }),
    [patchSettings],
  );

  const updateProfile = useCallback(
    (profileName: string, profileIntention: string) =>
      patchSettings({ profileName, profileIntention }),
    [patchSettings],
  );

  const connectContact = useCallback(
    (contactType: ContactType, contactValue: string, syncedAt?: string) =>
      patchSettings({
        contactType,
        contactValue,
        lastSyncedAt: syncedAt ?? new Date().toISOString(),
      }),
    [patchSettings],
  );

  const disconnectContact = useCallback(
    () =>
      patchSettings({
        contactType: undefined,
        contactValue: undefined,
        lastSyncedAt: undefined,
      }),
    [patchSettings],
  );

  const setLastSyncedAt = useCallback(
    (lastSyncedAt: string) => patchSettings({ lastSyncedAt }),
    [patchSettings],
  );

  const applyRestoredSettings = useCallback(
    (patch: Partial<WirdSettings>) => patchSettings(patch),
    [patchSettings],
  );

  const setNotificationsEnabled = useCallback(
    (notificationsEnabled: boolean) => patchSettings({ notificationsEnabled }),
    [patchSettings],
  );

  const setMorningReminder = useCallback(
    (morningReminder: boolean) => patchSettings({ morningReminder }),
    [patchSettings],
  );

  const setEveningReminder = useCallback(
    (eveningReminder: boolean) => patchSettings({ eveningReminder }),
    [patchSettings],
  );

  const setReminderTime = useCallback(
    (reminderTime: string) => patchSettings({ reminderTime }),
    [patchSettings],
  );

  const value = useMemo<SettingsContextValue>(
    () => ({
      ...settings,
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
    }),
    [
      settings,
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
    ],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return ctx;
}

export function useThemeModeOptional(): ThemeMode {
  const ctx = useContext(SettingsContext);
  return ctx?.themeMode ?? 'light';
}
