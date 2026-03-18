const QUOTA_KEY = "ths_quota";
export const DAILY_LIMIT = 10;

interface QuotaStore {
  date: string;
  used: number;
}

function todayISO(): string {
  return new Date().toISOString().split("T")[0];
}

function readStore(): QuotaStore | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(QUOTA_KEY);
    if (!raw) return null;
    const parsed: QuotaStore = JSON.parse(raw);
    // Reset if it's a new day
    if (parsed.date !== todayISO()) {
      localStorage.removeItem(QUOTA_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getQuota(): { used: number; limit: number; remaining: number } {
  const store = readStore();
  const used = store?.used ?? 0;
  return { used, limit: DAILY_LIMIT, remaining: Math.max(0, DAILY_LIMIT - used) };
}

export function incrementQuota(): void {
  if (typeof window === "undefined") return;
  const current = getQuota();
  const store: QuotaStore = { date: todayISO(), used: current.used + 1 };
  localStorage.setItem(QUOTA_KEY, JSON.stringify(store));
}

export function isQuotaExceeded(): boolean {
  return getQuota().remaining === 0;
}
