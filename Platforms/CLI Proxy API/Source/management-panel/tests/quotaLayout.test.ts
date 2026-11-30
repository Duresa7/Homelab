import { describe, expect, test } from 'bun:test';
import {
  moveId,
  numeralDurations,
  orderIds,
  quotaBalanceCells,
  quotaColumnRows,
  summarizeModels,
} from '@/features/dashboard/quotaLayout';

const en: Record<string, string> = {
  'quota_summary.short_group_gemini_models': 'Gemini',
  'quota_summary.short_group_claude_gpt_models': 'Claude/GPT',
  'quota_summary.short_five_hour_limit': '5-hour',
  'quota_summary.short_weekly_limit': 'weekly',
  'quota_summary.short_label': '{{group}} {{window}}',
  'antigravity_quota.group_gemini_models': 'Gemini models',
  'antigravity_quota.group_claude_gpt_models': 'Claude and GPT models',
  'antigravity_quota.five_hour_limit': '5-hour limit',
  'antigravity_quota.weekly_limit': 'Weekly limit',
  'quota_summary.balance_available': 'available',
  'quota_summary.balance_off': 'Off',
  'quota_summary.balance_of_limit': 'of {{limit}} this month',
  'codex_quota.credit_unlimited': 'Unlimited',
};

const t = (key: string, params?: Record<string, string | number>) =>
  (en[key] ?? key).replace(/\{\{(\w+)\}\}/g, (_m, name: string) => String(params?.[name] ?? ''));

const antigravity = {
  status: 'success',
  groups: [
    {
      id: 'claude-gpt',
      label: 'Claude and GPT models',
      buckets: [
        { id: 'weekly', label: 'Weekly', window: 'weekly', remainingFraction: 0, periodHours: 168 },
        { id: 'five', label: 'Five hour', window: 'five_hour', remainingFraction: 1, periodHours: 5 },
      ],
    },
    {
      id: 'gemini',
      label: 'Gemini Models',
      buckets: [
        { id: 'five', label: 'Five hour', window: 'five_hour', remainingFraction: 0.53, periodHours: 5 },
        { id: 'weekly', label: 'Weekly', window: 'weekly', remainingFraction: 0.86, periodHours: 168 },
      ],
    },
  ],
};

describe('dashboard quota columns', () => {
  test('antigravity keeps the provider order instead of tightest first', () => {
    const rows = quotaColumnRows('antigravity', antigravity, t);
    expect(rows.map((row) => row.id)).toEqual([
      'claude-gpt:weekly',
      'claude-gpt:five',
      'gemini:five',
      'gemini:weekly',
    ]);
  });

  test('antigravity gets short and full localized names', () => {
    const rows = quotaColumnRows('antigravity', antigravity, t);
    expect(rows.map((row) => row.shortLabel)).toEqual([
      'Claude/GPT weekly',
      'Claude/GPT 5-hour',
      'Gemini 5-hour',
      'Gemini weekly',
    ]);
    expect(rows[0].label).toBe('Claude and GPT models · Weekly limit');
  });

  test('spelled-out durations become numerals', () => {
    expect(numeralDurations('Five hour limit')).toBe('5-hour limit');
    expect(numeralDurations('Seven day window')).toBe('7-day window');
    expect(numeralDurations('Weekly limit')).toBe('Weekly limit');
  });
});

describe('dashboard column order', () => {
  test('saved order first, unseen ids keep their default place', () => {
    expect(orderIds(undefined, ['a', 'b', 'c'])).toEqual(['a', 'b', 'c']);
    expect(orderIds(['c', 'a'], ['a', 'b', 'c'])).toEqual(['c', 'a', 'b']);
  });

  test('moving a column to the front or the end', () => {
    expect(moveId(undefined, ['a', 'b', 'c', 'd'], 'd', 'a')).toEqual(['d', 'a', 'b', 'c']);
    expect(moveId(undefined, ['a', 'b', 'c', 'd'], 'a', null)).toEqual(['b', 'c', 'd', 'a']);
  });

  test('ids that are not columns right now keep their slot', () => {
    // "x" belongs to an account that is not loaded yet.
    const next = moveId(['a', 'x', 'b', 'c'], ['a', 'b', 'c'], 'c', 'a');
    expect(next).toEqual(['c', 'x', 'a', 'b']);
    expect(orderIds(next, ['a', 'b', 'c'])).toEqual(['c', 'a', 'b']);
  });
});

describe('dashboard balances', () => {
  test('codex credit balance and manual resets', () => {
    const cells = quotaBalanceCells(
      'codex',
      { status: 'success', windows: [], creditBalance: '1250', rateLimitResetCreditsAvailableCount: 2 },
      t
    );
    expect(cells.map((cell) => [cell.id, cell.detail])).toEqual([
      ['credit_balance', null],
      ['manual_resets', 'available'],
    ]);
    expect(cells[1].value).toBe('2');
  });

  test('codex unlimited credits and unreported balances', () => {
    expect(
      quotaBalanceCells('codex', { status: 'success', windows: [], creditsUnlimited: true }, t)
    ).toEqual([{ id: 'credit_balance', value: 'Unlimited', detail: null }]);
    expect(quotaBalanceCells('codex', { status: 'success', windows: [] }, t)).toEqual([]);
  });

  test('claude extra usage, on and off', () => {
    const extra = {
      isEnabled: true,
      monthlyLimit: 5000,
      usedCredits: 1240,
      utilization: null,
      currency: 'USD',
      disabledReason: null,
      userDisabled: null,
      spendLimitReached: null,
    };
    const [on] = quotaBalanceCells('claude', { status: 'success', windows: [], extraUsage: extra }, t);
    expect(on.id).toBe('extra_usage');
    expect(on.value).toContain('12.4');
    expect(on.detail).toContain('50');
    const [off] = quotaBalanceCells(
      'claude',
      { status: 'success', windows: [], extraUsage: { ...extra, isEnabled: false } },
      t
    );
    expect(off.value).toBe('Off');
  });

  test('providers without balances report none', () => {
    expect(quotaBalanceCells('antigravity', antigravity, t)).toEqual([]);
  });
});

describe('summarizeModels', () => {
  const lists: Record<string, string[] | null> = {
    main: ['opus-5-5', 'gemini-4-argon', 'gemini-3.8-flash', 'gpt-oss'],
    alt: ['opus-5-5', 'gemini-4-argon', 'gemini-3.8-flash', 'gpt-oss'],
    blue: ['opus-4-6', 'gemini-3.8-flash', 'gpt-oss'],
    off: null,
  };
  const of = (name: string) => lists[name];

  test('lists shared models once and groups accounts with the same additions', () => {
    const summary = summarizeModels(['main', 'alt', 'blue', 'off'], of);
    expect(summary.shared).toEqual(['gemini-3.8-flash', 'gpt-oss']);
    expect(summary.extras).toEqual([
      { members: ['main', 'alt'], models: ['opus-5-5', 'gemini-4-argon'] },
      { members: ['blue'], models: ['opus-4-6'] },
    ]);
    expect(summary.missing).toEqual(['off']);
  });

  test('identical accounts have no extras', () => {
    const summary = summarizeModels(['main', 'alt'], of);
    expect(summary.shared).toEqual(lists.main!);
    expect(summary.extras).toEqual([]);
  });

  test('a single account shares its whole list', () => {
    expect(summarizeModels(['blue'], of).shared).toEqual(lists.blue!);
  });

  test('nothing loaded yet', () => {
    expect(summarizeModels(['off'], of)).toEqual({ shared: [], extras: [], missing: ['off'] });
  });
});
