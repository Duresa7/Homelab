import { describe, expect, test } from 'bun:test';
import { QUOTA_STALE_MS, selectAutoLoadTargets } from '@/features/quota/hooks/useQuotaAutoLoad';
import { formatCountdown, remainingTone, summarizeQuota } from '@/features/quota/summary';

const t = (key: string, params?: Record<string, string | number>) =>
  params ? `${key}:${JSON.stringify(params)}` : key;

describe('quota auto-load selection', () => {
  test('fetches every unseen, enabled credential on first sight', () => {
    const log = new Map<string, number>();
    const picked = selectAutoLoadTargets(
      [
        { key: 'a', disabled: false, status: undefined },
        { key: 'b', disabled: true, status: undefined },
        { key: 'c', disabled: false, status: 'loading' },
        { key: 'd', disabled: false, status: 'error' },
      ],
      log,
      1_000
    );
    expect(picked).toEqual(['a', 'd']);
    expect(log.get('a')).toBe(1_000);
  });

  test('does not refetch fresh data, but refetches once it is stale', () => {
    const log = new Map<string, number>([['a', 1_000]]);
    const candidate = { key: 'a', disabled: false, status: 'success' as const };
    expect(selectAutoLoadTargets([candidate], log, 1_000 + QUOTA_STALE_MS - 1)).toEqual([]);
    expect(selectAutoLoadTargets([candidate], log, 1_000 + QUOTA_STALE_MS)).toEqual(['a']);
  });

  test('adopts quota that was already loaded by hand as fresh', () => {
    const log = new Map<string, number>();
    const candidate = { key: 'a', disabled: false, status: 'success' as const };
    expect(selectAutoLoadTargets([candidate], log, 5_000)).toEqual([]);
    expect(log.get('a')).toBe(5_000);
  });
});

describe('quota summary', () => {
  test('claude/codex windows become remaining percent, shortest window first', () => {
    const rows = summarizeQuota(
      'codex',
      {
        status: 'success',
        windows: [
          { id: 'weekly', label: 'Weekly', usedPercent: 62, resetLabel: '', resetAtMs: 9, periodHours: 168 },
          { id: 'five', label: '5h', usedPercent: 10, resetLabel: '', resetAtMs: 5, periodHours: 5 },
        ],
      },
      t
    );
    expect(rows.map((row) => [row.id, row.remainingPercent])).toEqual([
      ['five', 90],
      ['weekly', 38],
    ]);
  });

  test('devin daily and weekly windows show remaining percent, daily first', () => {
    const rows = summarizeQuota(
      'devin',
      {
        status: 'success',
        windows: [
          { id: 'weekly', label: 'Weekly limit', remainingPercent: 64, resetAtMs: 9, periodHours: 168 },
          { id: 'daily', remainingPercent: 87.5, resetAtMs: 5, periodHours: 24 },
        ],
        observedAtMs: 1,
        plan: null,
        planStartMs: null,
        planEndMs: null,
      },
      t
    );
    expect(rows.map((row) => [row.id, row.label, row.remainingPercent, row.resetAtMs])).toEqual([
      ['daily', 'devin_quota.daily', 87.5, 5],
      ['weekly', 'Weekly limit', 64, 9],
    ]);
  });

  test('devin windows with no observation are dropped', () => {
    const rows = summarizeQuota(
      'devin',
      {
        status: 'success',
        windows: [
          { id: 'daily', remainingPercent: null, resetAtMs: null, periodHours: 24 },
          { id: 'weekly', remainingPercent: 0, resetAtMs: null, periodHours: 168 },
        ],
      },
      t
    );
    expect(rows.map((row) => row.id)).toEqual(['weekly']);
  });

  test('antigravity buckets are remaining fractions, tightest first', () => {
    const rows = summarizeQuota(
      'antigravity',
      {
        status: 'success',
        groups: [
          { id: 'g1', label: 'Gemini', buckets: [{ id: 'b1', label: 'Pro', remainingFraction: 0.8 }] },
          { id: 'g2', label: 'Claude', buckets: [{ id: 'b2', label: 'Opus', remainingFraction: 0.2 }] },
        ],
      },
      t
    );
    expect(rows.map((row) => [row.label, row.remainingPercent])).toEqual([
      ['Claude', 20],
      ['Gemini', 80],
    ]);
  });

  test('providers without windows yield no rows', () => {
    expect(summarizeQuota('xai', { status: 'success', billing: null }, t)).toEqual([]);
    expect(summarizeQuota('claude', undefined, t)).toEqual([]);
  });

  test('countdown is compact and hides past instants', () => {
    expect(formatCountdown(null, 0)).toBeNull();
    expect(formatCountdown(-1, 0)).toBeNull();
    expect(formatCountdown(45 * 60_000, 0)).toBe('45m');
    expect(formatCountdown((3 * 60 + 12) * 60_000, 0)).toBe('3h 12m');
    expect(formatCountdown((5 * 24 + 4) * 3_600_000, 0)).toBe('5d 4h');
  });

  test('tone tracks how much is left', () => {
    expect(remainingTone(null)).toBe('unknown');
    expect(remainingTone(8)).toBe('critical');
    expect(remainingTone(25)).toBe('low');
    expect(remainingTone(70)).toBe('good');
  });
});
