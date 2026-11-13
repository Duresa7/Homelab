/**
 * Load quota as soon as a credential is on screen, instead of waiting for a click.
 *
 * - First sight of a credential in this session: fetch it.
 * - Seen before: reuse the cached state until it is older than QUOTA_STALE_MS,
 *   then fetch again the next time a page that shows it mounts. No polling.
 * - Disabled credentials and in-flight requests are skipped.
 *
 * The attempt log is module-level so the dashboard and the quota page share it:
 * walking between them does not refetch fresh data.
 */

import { useEffect } from 'react';
import { useQuotaStore } from '@/stores/useQuotaStore';
import { getQuotaCacheKey } from '@/utils/quota/identity';
import type { QuotaFileEntry } from '../logic';
import { QUOTA_ADAPTERS, getQuotaMap } from '../providers';

export const QUOTA_STALE_MS = 5 * 60_000;

const attemptedAt = new Map<string, number>();

export interface AutoLoadCandidate {
  key: string;
  disabled: boolean;
  status: 'idle' | 'loading' | 'success' | 'error' | undefined;
}

/**
 * Pure selection rule, exported for tests: which candidates to fetch now.
 * Records the attempt time for every candidate it returns, and adopts quota
 * that is already on screen (loaded by hand) as fresh.
 */
export function selectAutoLoadTargets(
  candidates: AutoLoadCandidate[],
  log: Map<string, number>,
  nowMs: number,
  staleMs = QUOTA_STALE_MS
): string[] {
  const picked: string[] = [];
  for (const candidate of candidates) {
    if (candidate.disabled || candidate.status === 'loading') continue;
    const last = log.get(candidate.key);
    if (last === undefined && candidate.status === 'success') {
      log.set(candidate.key, nowMs);
      continue;
    }
    if (last !== undefined && nowMs - last < staleMs) continue;
    log.set(candidate.key, nowMs);
    picked.push(candidate.key);
  }
  return picked;
}

export function useQuotaAutoLoad(
  entries: QuotaFileEntry[],
  disabled: boolean,
  loadQuota: (targets: QuotaFileEntry[]) => Promise<void>
) {
  const session = useQuotaStore((state) => state.cacheGeneration);
  const fileGenerations = useQuotaStore((state) => state.fileGenerations);

  useEffect(() => {
    if (disabled || entries.length === 0) return;
    const byKey = new Map<string, QuotaFileEntry>();
    const candidates: AutoLoadCandidate[] = entries.map((entry) => {
      const cacheKey = getQuotaCacheKey(entry.file);
      const key = JSON.stringify([
        session,
        fileGenerations[entry.file.name] ?? 0,
        entry.type,
        cacheKey,
      ]);
      byKey.set(key, entry);
      return {
        key,
        disabled: Boolean(entry.file.disabled),
        status: getQuotaMap(QUOTA_ADAPTERS[entry.type])[cacheKey]?.status,
      };
    });
    const targets = selectAutoLoadTargets(candidates, attemptedAt, Date.now())
      .map((key) => byKey.get(key))
      .filter((entry): entry is QuotaFileEntry => entry !== undefined);
    if (targets.length > 0) void loadQuota(targets);
  }, [disabled, entries, fileGenerations, loadQuota, session]);
}
