/**
 * Provider-neutral quota summary for compact views (the dashboard list).
 *
 * The quota page renders each provider's full body; this only answers "how much
 * is left in each window, and when does it come back" so one row per credential
 * can show every provider the same way. Providers whose quota is not a set of
 * windows (xAI billing) return no rows and the view links to the full card.
 *
 * Pure and React-free. Labels go through the translate function passed in.
 */

import type {
  AntigravityQuotaState,
  ClaudeQuotaState,
  CodexQuotaState,
  DevinQuotaState,
  KimiQuotaState,
  MetaQuotaState,
} from '@/types';
import type { QuotaProviderType } from './providers/types';

export interface QuotaSummaryRow {
  id: string;
  label: string;
  /** Percent of the window still available, 0–100; null when the provider did not say. */
  remainingPercent: number | null;
  /** Reset instant in epoch ms, when known. */
  resetAtMs: number | null;
  /** Window length in hours, used to order rows (shortest first). */
  periodHours: number | null;
}

type Translate = (key: string, params?: Record<string, string | number>) => string;

const clampPercent = (value: number) => Math.max(0, Math.min(100, value));

const fromUsed = (used: number | null | undefined): number | null =>
  typeof used === 'number' && Number.isFinite(used) ? clampPercent(100 - used) : null;

const finiteOrNull = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

const byPeriod = (a: QuotaSummaryRow, b: QuotaSummaryRow) =>
  (a.periodHours ?? Number.MAX_SAFE_INTEGER) - (b.periodHours ?? Number.MAX_SAFE_INTEGER);

export function summarizeQuota(
  type: QuotaProviderType,
  state: unknown,
  t: Translate,
  maxRows = 4
): QuotaSummaryRow[] {
  if (!state || typeof state !== 'object') return [];
  let rows: QuotaSummaryRow[];

  switch (type) {
    case 'claude':
    case 'codex': {
      const windows = (state as ClaudeQuotaState | CodexQuotaState).windows ?? [];
      rows = windows.map((window) => ({
        id: window.id,
        label: window.labelKey
          ? t(
              window.labelKey,
              ('labelParams' in window ? window.labelParams : undefined) as
                | Record<string, string | number>
                | undefined
            )
          : window.label,
        remainingPercent: fromUsed(window.usedPercent),
        resetAtMs: finiteOrNull(window.resetAtMs),
        periodHours: finiteOrNull(window.periodHours),
      }));
      rows.sort(byPeriod);
      break;
    }
    case 'antigravity':
    case 'plugin': {
      const groups = (state as AntigravityQuotaState).groups ?? [];
      rows = groups.flatMap((group) =>
        group.buckets.map((bucket) => ({
          id: `${group.id}:${bucket.id}`,
          label: group.buckets.length > 1 ? `${group.label} · ${bucket.label}` : group.label,
          remainingPercent: clampPercent(bucket.remainingFraction * 100),
          resetAtMs: finiteOrNull(bucket.resetAtMs),
          periodHours: finiteOrNull(bucket.periodHours),
        }))
      );
      // Many model groups: show the tightest ones first.
      rows.sort((a, b) => (a.remainingPercent ?? 100) - (b.remainingPercent ?? 100));
      break;
    }
    case 'kimi': {
      const kimiRows = (state as KimiQuotaState).rows ?? [];
      rows = kimiRows.map((row) => ({
        id: row.id,
        label: row.labelKey
          ? t(row.labelKey, (row.labelParams ?? {}) as Record<string, string | number>)
          : (row.label ?? ''),
        remainingPercent: row.limit > 0 ? clampPercent((1 - row.used / row.limit) * 100) : null,
        resetAtMs: finiteOrNull(row.resetAtMs),
        periodHours: finiteOrNull(row.periodHours),
      }));
      rows.sort(byPeriod);
      break;
    }
    case 'devin': {
      const windows = (state as DevinQuotaState).windows ?? [];
      rows = windows
        .filter((window) => window.remainingPercent !== null || window.resetAtMs !== null)
        .map((window) => ({
          id: window.id,
          label: window.label ?? t(`devin_quota.${window.id}`),
          remainingPercent:
            window.remainingPercent === null ? null : clampPercent(window.remainingPercent),
          resetAtMs: finiteOrNull(window.resetAtMs),
          periodHours: finiteOrNull(window.periodHours),
        }));
      rows.sort(byPeriod);
      break;
    }
    case 'meta': {
      const windows = (state as MetaQuotaState).data?.windows ?? [];
      rows = windows.map((window) => ({
        id: window.id,
        label: window.id === 'weekly' ? t('quota_summary.weekly') : t('quota_summary.window'),
        remainingPercent: fromUsed(window.usedPercent),
        resetAtMs: typeof window.resetAt === 'number' ? window.resetAt * 1000 : null,
        periodHours:
          typeof window.durationMinutes === 'number' ? window.durationMinutes / 60 : null,
      }));
      rows.sort(byPeriod);
      break;
    }
    default:
      return [];
  }

  return rows.slice(0, maxRows);
}

/** Compact countdown: "45m", "3h 12m", "5d 4h". Past or unknown instants return null. */
export function formatCountdown(resetAtMs: number | null, nowMs: number): string | null {
  if (resetAtMs === null) return null;
  const diff = resetAtMs - nowMs;
  if (diff <= 0) return null;
  const minutes = Math.ceil(diff / 60_000);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    const rest = minutes % 60;
    return rest ? `${hours}h ${rest}m` : `${hours}h`;
  }
  const days = Math.floor(hours / 24);
  const restHours = hours % 24;
  return restHours ? `${days}d ${restHours}h` : `${days}d`;
}

export type RemainingTone = 'good' | 'low' | 'critical' | 'unknown';

export function remainingTone(remainingPercent: number | null): RemainingTone {
  if (remainingPercent === null) return 'unknown';
  if (remainingPercent <= 10) return 'critical';
  if (remainingPercent <= 30) return 'low';
  return 'good';
}
