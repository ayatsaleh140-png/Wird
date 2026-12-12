import { Platform } from 'react-native';
import { SunnahItem } from '@/data/sunnahs';
import { DailyHistoryMap } from '@/context/WirdContext';

export type ContactType = 'email' | 'phone';

function getApiBase(): string {
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  if (domain) {
    return `https://${domain}/api`;
  }
  if (Platform.OS === 'web') {
    return '/api';
  }
  return '/api';
}

export interface SyncPayload {
  contactType: ContactType;
  contactValue: string;
  profileName: string;
  profileIntention: string;
  wirdData: {
    sunnahs: SunnahItem[];
    dailyHistory: DailyHistoryMap;
    settings?: Record<string, unknown>;
  };
}

export interface SyncResponse {
  ok: boolean;
  contactType: ContactType;
  contactValue: string;
  syncedAt: string;
}

export interface RestoreResponse {
  found: boolean;
  contactType?: ContactType;
  contactValue?: string;
  profileName?: string;
  profileIntention?: string;
  wirdData?: {
    sunnahs?: SunnahItem[];
    dailyHistory?: DailyHistoryMap;
    settings?: Record<string, unknown>;
  };
  updatedAt?: string;
}

export async function syncWirdProfile(
  payload: SyncPayload,
): Promise<SyncResponse> {
  const res = await fetch(`${getApiBase()}/wird/sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || 'Could not save your data right now.');
  }
  return (await res.json()) as SyncResponse;
}

export async function restoreWirdProfile(
  contactType: ContactType,
  contactValue: string,
): Promise<RestoreResponse> {
  const params = new URLSearchParams({
    contactType,
    contactValue: contactValue.trim(),
  });
  const res = await fetch(`${getApiBase()}/wird/restore?${params.toString()}`);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || 'Could not check for saved data right now.');
  }
  return (await res.json()) as RestoreResponse;
}
