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

const STORAGE_KEY = '@wird_sunnahs_v1';

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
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

interface WirdContextValue {
  sunnahs: SunnahItem[];
  isLoading: boolean;
  countsByStage: Record<ProgressStage, number>;
  completedTodayCount: number;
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
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && active) {
          const parsed = JSON.parse(raw) as SunnahItem[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            const today = getTodayKey();
            // Reset todayCount if lastPracticedDate is from a previous day
            const normalized = parsed.map((item) => {
              if (
                item.lastPracticedDate &&
                item.lastPracticedDate !== today &&
                item.todayCount > 0
              ) {
                return { ...item, todayCount: 0 };
              }
              return item;
            });
            setSunnahs(normalized);
          }
        }
      } catch {
        // Keep initial seed if storage fails
      } finally {
        if (active) setIsLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback((next: SunnahItem[]) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const updateSunnahs = useCallback(
    (updater: (prev: SunnahItem[]) => SunnahItem[]) => {
      setSunnahs((prev) => {
        const next = updater(prev);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const getSunnahById = useCallback(
    (id: string) => sunnahs.find((s) => s.id === id),
    [sunnahs],
  );

  const setSunnahStage = useCallback(
    (id: string, stage: ProgressStage) => {
      updateSunnahs((prev) =>
        prev.map((item) => (item.id === id ? { ...item, stage } : item)),
      );
    },
    [updateSunnahs],
  );

  const incrementTodayCount = useCallback(
    (id: string, step = 1) => {
      const today = getTodayKey();
      updateSunnahs((prev) =>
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
    [updateSunnahs],
  );

  const resetTodayCount = useCallback(
    (id: string) => {
      updateSunnahs((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, todayCount: 0 } : item,
        ),
      );
    },
    [updateSunnahs],
  );

  const toggleDailyPractice = useCallback(
    (id: string) => {
      const today = getTodayKey();
      updateSunnahs((prev) =>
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
    [updateSunnahs],
  );

  const updateNote = useCallback(
    (id: string, note: string) => {
      updateSunnahs((prev) =>
        prev.map((item) => (item.id === id ? { ...item, note } : item)),
      );
    },
    [updateSunnahs],
  );

  const addCustomSunnah = useCallback(
    (input: AddSunnahInput): string => {
      const newId =
        'custom-' + Date.now().toString() + Math.random().toString(36).slice(2, 7);
      const created: SunnahItem = {
        ...input,
        id: newId,
        todayCount: 0,
        totalPractices: 0,
        isCustom: true,
      };
      updateSunnahs((prev) => [created, ...prev]);
      return newId;
    },
    [updateSunnahs],
  );

  const deleteCustomSunnah = useCallback(
    (id: string) => {
      updateSunnahs((prev) => prev.filter((item) => item.id !== id));
    },
    [updateSunnahs],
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

  const completedTodayCount = useMemo(
    () => sunnahs.filter((s) => s.todayCount >= s.targetCount).length,
    [sunnahs],
  );

  const value = useMemo<WirdContextValue>(
    () => ({
      sunnahs,
      isLoading,
      countsByStage,
      completedTodayCount,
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
      isLoading,
      countsByStage,
      completedTodayCount,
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
