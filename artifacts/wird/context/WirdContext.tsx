import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  HadithSource,
  INITIAL_SUNNAHS,
  ProgressStage,
  SunnahCategory,
  SunnahItem,
} from '@/data/sunnahs';

const STORAGE_KEY = '@wird_state_v2';

export interface DayRecord {
  completedIds: string[];
  totalActive: number;
}

export type DailyHistoryMap = Record<string, DayRecord>;

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayKey(): string {
  return formatDateKey(new Date());
}

function isActiveDailyStage(stage: ProgressStage): boolean {
  return stage === 'practiced' || stage === 'mastered' || stage === 'reviving';
}

function buildInitialHistory(sunnahs: SunnahItem[]): DailyHistoryMap {
  const history: DailyHistoryMap = {};
  const today = new Date();
  const activeSunnahs = sunnahs.filter((s) => isActiveDailyStage(s.stage));
  const activeIds = activeSunnahs.map((s) => s.id);
  const totalActive = activeIds.length;

  // Seed earlier days in the current month with realistic devotion patterns
  const sampleRatios = [0.85, 0.92, 0.5, 0.2, 0.78, 1.0, 0.55, 0.85, 0.25, 0.9];
  const currentDayOfMonth = today.getDate();

  for (let day = 1; day < currentDayOfMonth; day += 1) {
    const pastDate = new Date(today.getFullYear(), today.getMonth(), day);
    const key = formatDateKey(pastDate);
    const ratio = sampleRatios[(day - 1) % sampleRatios.length];
    const count = Math.round(totalActive * ratio);
    history[key] = {
      completedIds: activeIds.slice(0, count),
      totalActive,
    };
  }

  // Record today's actual initial state
  const todayCompleted = activeSunnahs
    .filter((s) => s.todayCount >= s.targetCount)
    .map((s) => s.id);
  history[formatDateKey(today)] = {
    completedIds: todayCompleted,
    totalActive,
  };

  return history;
}

function syncTodayHistory(
  prevHistory: DailyHistoryMap,
  sunnahs: SunnahItem[],
): DailyHistoryMap {
  const today = getTodayKey();
  const active = sunnahs.filter((s) => isActiveDailyStage(s.stage));
  const completedIds = active
    .filter((s) => s.todayCount >= s.targetCount)
    .map((s) => s.id);

  return {
    ...prevHistory,
    [today]: {
      completedIds,
      totalActive: active.length,
    },
  };
}

export interface AddSunnahInput {
  title: string;
  category: SunnahCategory;
  source: HadithSource;
  reference: string;
  narrator: string;
  arabic?: string;
  transliteration?: string;
  translation: string;
  howToPractice: string;
  hadithExcerpt: string;
  targetCount: number;
  stage: ProgressStage;
}

interface StoredPayload {
  sunnahs: SunnahItem[];
  dailyHistory: DailyHistoryMap;
  lastSavedDate?: string;
}

interface WirdContextValue {
  sunnahs: SunnahItem[];
  activeDailySunnahs: SunnahItem[];
  dailyHistory: DailyHistoryMap;
  todayKey: string;
  isLoading: boolean;
  countsByStage: Record<ProgressStage, number>;
  completedTodayActiveCount: number;
  getSunnahById: (id: string) => SunnahItem | undefined;
  setSunnahStage: (id: string, stage: ProgressStage) => void;
  incrementTodayCount: (id: string, step?: number) => void;
  resetTodayCount: (id: string) => void;
  toggleDailyPractice: (id: string) => void;
  updateNote: (id: string, note: string) => void;
  addCustomSunnah: (input: AddSunnahInput) => string;
  deleteCustomSunnah: (id: string) => void;
}

const WirdContext = createContext<WirdContextValue | undefined>(undefined);

export function WirdProvider({ children }: { children: React.ReactNode }) {
  const [sunnahs, setSunnahs] = useState<SunnahItem[]>(INITIAL_SUNNAHS);
  const [dailyHistory, setDailyHistory] = useState<DailyHistoryMap>(() =>
    buildInitialHistory(INITIAL_SUNNAHS),
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const todayKey = getTodayKey();

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && active) {
          const parsed = JSON.parse(raw) as StoredPayload;
          if (Array.isArray(parsed.sunnahs) && parsed.sunnahs.length > 0) {
            const today = getTodayKey();
            const isNewDay = parsed.lastSavedDate && parsed.lastSavedDate !== today;
            const normalized = isNewDay
              ? parsed.sunnahs.map((item) => ({ ...item, todayCount: 0 }))
              : parsed.sunnahs;

            const baseHistory =
              parsed.dailyHistory && typeof parsed.dailyHistory === 'object'
                ? parsed.dailyHistory
                : buildInitialHistory(normalized);

            setSunnahs(normalized);
            setDailyHistory(syncTodayHistory(baseHistory, normalized));
          }
        }
      } catch {
        // Keep defaults
      } finally {
        if (active) setIsLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const persistAll = useCallback(
    (nextSunnahs: SunnahItem[], nextHistory: DailyHistoryMap) => {
      const payload: StoredPayload = {
        sunnahs: nextSunnahs,
        dailyHistory: nextHistory,
        lastSavedDate: getTodayKey(),
      };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {});
    },
    [],
  );

  const updateState = useCallback(
    (updater: (prev: SunnahItem[]) => SunnahItem[]) => {
      setSunnahs((prevSunnahs) => {
        const nextSunnahs = updater(prevSunnahs);
        setDailyHistory((prevHistory) => {
          const nextHistory = syncTodayHistory(prevHistory, nextSunnahs);
          persistAll(nextSunnahs, nextHistory);
          return nextHistory;
        });
        return nextSunnahs;
      });
    },
    [persistAll],
  );

  const getSunnahById = useCallback(
    (id: string) => sunnahs.find((s) => s.id === id),
    [sunnahs],
  );

  const setSunnahStage = useCallback(
    (id: string, stage: ProgressStage) => {
      updateState((prev) =>
        prev.map((item) => (item.id === id ? { ...item, stage } : item)),
      );
    },
    [updateState],
  );

  const incrementTodayCount = useCallback(
    (id: string, step = 1) => {
      const today = getTodayKey();
      updateState((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextCount = item.todayCount + step;
          const reachedTargetNow =
            item.todayCount < item.targetCount &&
            nextCount >= item.targetCount;
          return {
            ...item,
            todayCount: nextCount,
            totalPractices: reachedTargetNow
              ? item.totalPractices + 1
              : item.totalPractices,
            lastPracticedDate: today,
          };
        }),
      );
    },
    [updateState],
  );

  const resetTodayCount = useCallback(
    (id: string) => {
      updateState((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, todayCount: 0 } : item,
        ),
      );
    },
    [updateState],
  );

  const toggleDailyPractice = useCallback(
    (id: string) => {
      const today = getTodayKey();
      updateState((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const isComplete = item.todayCount >= item.targetCount;
          if (isComplete) {
            return {
              ...item,
              todayCount: 0,
            };
          }
          return {
            ...item,
            todayCount: item.targetCount,
            totalPractices: item.totalPractices + 1,
            lastPracticedDate: today,
          };
        }),
      );
    },
    [updateState],
  );

  const updateNote = useCallback(
    (id: string, note: string) => {
      updateState((prev) =>
        prev.map((item) => (item.id === id ? { ...item, note } : item)),
      );
    },
    [updateState],
  );

  const addCustomSunnah = useCallback(
    (input: AddSunnahInput): string => {
      const newId =
        'custom-' +
        Date.now().toString() +
        Math.random().toString(36).slice(2, 7);
      const created: SunnahItem = {
        ...input,
        id: newId,
        todayCount: 0,
        totalPractices: 0,
        isCustom: true,
      };
      updateState((prev) => [created, ...prev]);
      return newId;
    },
    [updateState],
  );

  const deleteCustomSunnah = useCallback(
    (id: string) => {
      updateState((prev) => prev.filter((item) => item.id !== id));
    },
    [updateState],
  );

  const activeDailySunnahs = useMemo(
    () => sunnahs.filter((s) => isActiveDailyStage(s.stage)),
    [sunnahs],
  );

  const countsByStage = useMemo<Record<ProgressStage, number>>(() => {
    const counts: Record<ProgressStage, number> = {
      want_to_practice: 0,
      practiced: 0,
      mastered: 0,
      reviving: 0,
    };
    for (const s of sunnahs) {
      counts[s.stage] += 1;
    }
    return counts;
  }, [sunnahs]);

  const completedTodayActiveCount = useMemo(
    () =>
      activeDailySunnahs.filter((s) => s.todayCount >= s.targetCount).length,
    [activeDailySunnahs],
  );

  const value = useMemo<WirdContextValue>(
    () => ({
      sunnahs,
      activeDailySunnahs,
      dailyHistory,
      todayKey,
      isLoading,
      countsByStage,
      completedTodayActiveCount,
      getSunnahById,
      setSunnahStage,
      incrementTodayCount,
      resetTodayCount,
      toggleDailyPractice,
      updateNote,
      addCustomSunnah,
      deleteCustomSunnah,
    }),
    [
      sunnahs,
      activeDailySunnahs,
      dailyHistory,
      todayKey,
      isLoading,
      countsByStage,
      completedTodayActiveCount,
      getSunnahById,
      setSunnahStage,
      incrementTodayCount,
      resetTodayCount,
      toggleDailyPractice,
      updateNote,
      addCustomSunnah,
      deleteCustomSunnah,
    ],
  );

  return <WirdContext.Provider value={value}>{children}</WirdContext.Provider>;
}

export function useWird() {
  const ctx = useContext(WirdContext);
  if (!ctx) {
    throw new Error('useWird must be used within a WirdProvider');
  }
  return ctx;
}
