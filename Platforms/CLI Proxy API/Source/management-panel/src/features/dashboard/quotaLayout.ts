/**
 * Dashboard quota tables: column order, default names and balance cells.
 *
 * The dashboard groups credentials by provider and gives each provider one
 * table. Columns are the provider's quota windows, keyed by the window id from
 * summarizeQuota, so a column is the same window in every row. What the user
 * changes (card, row and column order, names, hidden columns, balances, account
 * nicknames) lives in
 * useQuotaLayoutStore; this module only computes from it.
 *
 * Pure and React-free. Labels go through the translate function passed in.
 */

import type { AntigravityQuotaState, ClaudeQuotaState, CodexQuotaState } from '@/types';
import {
  resolveAntigravityBucketLabelKey,
  resolveAntigravityGroupLabelKey,
} from '@/features/quota/providers/antigravity/labels';
import type { QuotaProviderType } from '@/features/quota/providers/types';
import { summarizeQuota, type QuotaSummaryRow } from '@/features/quota/summary';

type Translate = (key: string, params?: Record<string, string | number>) => string;

export interface QuotaColumnRow extends QuotaSummaryRow {
  /** Compact default name: "Gemini 5-hour", "Claude/GPT weekly". */
  shortLabel: string;
}

export type QuotaBalanceId = 'credit_balance' | 'manual_resets' | 'extra_usage';

export interface QuotaBalanceDef {
  id: QuotaBalanceId;
  labelKey: string;
}

export interface QuotaBalanceCell {
  id: QuotaBalanceId;
  value: string;
  detail: string | null;
}

/** Balances a provider can show as extra columns, in column order. */
export const QUOTA_BALANCES: Partial<Record<QuotaProviderType, QuotaBalanceDef[]>> = {
  codex: [
    { id: 'credit_balance', labelKey: 'codex_quota.credit_balance_label' },
    { id: 'manual_resets', labelKey: 'codex_quota.reset_credits_label' },
  ],
  claude: [{ id: 'extra_usage', labelKey: 'claude_quota.extra_usage_label' }],
};

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, twelve: 12, fifteen: 15, twenty: 20, thirty: 30,
};

const SPELLED_DURATION =
  /\b(one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty)[\s-]+(minute|hour|day|week)s?\b/gi;

/** "Five hour limit" -> "5-hour limit". Leaves text it does not recognise alone. */
export function numeralDurations(label: string): string {
  return label.replace(
    SPELLED_DURATION,
    (_match, word: string, unit: string) => `${NUMBER_WORDS[word.toLowerCase()]}-${unit.toLowerCase()}`
  );
}

/**
 * The provider's windows as columns, in the provider's own order.
 *
 * summarizeQuota puts Antigravity's tightest window first, which moves columns
 * between accounts; here Antigravity keeps the order its groups arrive in.
 */
export function quotaColumnRows(
  type: QuotaProviderType,
  state: unknown,
  t: Translate
): QuotaColumnRow[] {
  const rows = summarizeQuota(type, state, t, Number.MAX_SAFE_INTEGER);
  if (type !== 'antigravity' && type !== 'plugin') {
    return rows.map((row) => ({ ...row, shortLabel: numeralDurations(row.label) }));
  }

  const groups = (state as AntigravityQuotaState).groups ?? [];
  const byId = new Map(rows.map((row) => [row.id, row]));
  const out: QuotaColumnRow[] = [];
  for (const group of groups) {
    const groupKey = resolveAntigravityGroupLabelKey(group.label);
    const groupShort = groupKey ? t(`quota_summary.short_${groupKey}`) : group.label;
    const groupFull = groupKey ? t(`antigravity_quota.${groupKey}`) : group.label;
    for (const bucket of group.buckets) {
      const row = byId.get(`${group.id}:${bucket.id}`);
      if (!row) continue;
      if (group.buckets.length === 1) {
        out.push({ ...row, label: groupFull, shortLabel: groupShort });
        continue;
      }
      const bucketKey = resolveAntigravityBucketLabelKey(bucket.label, bucket.window);
      const windowShort = bucketKey ? t(`quota_summary.short_${bucketKey}`) : numeralDurations(bucket.label);
      const windowFull = bucketKey ? t(`antigravity_quota.${bucketKey}`) : bucket.label;
      out.push({
        ...row,
        label: `${groupFull} · ${windowFull}`,
        shortLabel: t('quota_summary.short_label', { group: groupShort, window: windowShort }),
      });
    }
  }
  return out;
}

/**
 * Ids in the saved order; ids the saved order has never seen keep their default
 * place after it. Used for columns, account rows and provider cards alike.
 */
export function orderIds(saved: readonly string[] | undefined, ids: readonly string[]): string[] {
  if (!saved?.length) return [...ids];
  const rank = (id: string) => {
    const index = saved.indexOf(id);
    return index < 0 ? saved.length + ids.indexOf(id) : index;
  };
  return [...ids].sort((a, b) => rank(a) - rank(b));
}

/**
 * New saved order after moving `id` in front of `beforeId` (null: to the end).
 * Ids from `saved` that are not on screen right now keep their relative place.
 */
export function moveId(
  saved: readonly string[] | undefined,
  ids: readonly string[],
  id: string,
  beforeId: string | null
): string[] {
  const all = [...(saved ?? [])];
  for (const current of ids) if (!all.includes(current)) all.push(current);
  const visible = orderIds(all, ids).filter((current) => current !== id);
  const at = beforeId === null ? visible.length : visible.indexOf(beforeId);
  visible.splice(at < 0 ? visible.length : at, 0, id);
  // Write the new visible order back into the slots the visible ids held.
  const slots = all
    .map((current, index) => (visible.includes(current) ? index : -1))
    .filter((index) => index >= 0);
  const next = [...all];
  slots.forEach((slot, index) => {
    next[slot] = visible[index];
  });
  return next;
}

const formatCredits = (value: string | number): string => {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: 2 }) : String(value);
};

const formatMinorCurrency = (minor: number, currency: string | null): string => {
  try {
    return (minor / 100).toLocaleString(undefined, {
      style: 'currency',
      currency: currency || 'USD',
      maximumFractionDigits: 2,
    });
  } catch {
    return (minor / 100).toFixed(2);
  }
};

/** Balance cells the provider reported. A balance it did not report is absent. */
export function quotaBalanceCells(
  type: QuotaProviderType,
  state: unknown,
  t: Translate
): QuotaBalanceCell[] {
  if (!state || typeof state !== 'object') return [];
  if (type === 'codex') {
    const codex = state as CodexQuotaState;
    const cells: QuotaBalanceCell[] = [];
    if (codex.creditsUnlimited) {
      cells.push({ id: 'credit_balance', value: t('codex_quota.credit_unlimited'), detail: null });
    } else if (codex.creditBalance !== null && codex.creditBalance !== undefined) {
      cells.push({ id: 'credit_balance', value: formatCredits(codex.creditBalance), detail: null });
    }
    if (typeof codex.rateLimitResetCreditsAvailableCount === 'number') {
      cells.push({
        id: 'manual_resets',
        value: String(codex.rateLimitResetCreditsAvailableCount),
        detail: t('quota_summary.balance_available'),
      });
    }
    return cells;
  }
  if (type === 'claude') {
    const extra = (state as ClaudeQuotaState).extraUsage;
    if (!extra) return [];
    if (!extra.isEnabled) {
      return [{ id: 'extra_usage', value: t('quota_summary.balance_off'), detail: null }];
    }
    const used = extra.usedCredits ?? 0;
    return [
      {
        id: 'extra_usage',
        value: formatMinorCurrency(used, extra.currency),
        detail:
          extra.monthlyLimit !== null
            ? t('quota_summary.balance_of_limit', {
                limit: formatMinorCurrency(extra.monthlyLimit, extra.currency),
              })
            : null,
      },
    ];
  }
  return [];
}

export interface ModelSetGroup<T> {
  /** The accounts that have exactly these extra models, in row order. */
  members: T[];
  models: string[];
}

export interface ModelSummary<T> {
  /** Models every loaded account has, in the order the first account lists them. */
  shared: string[];
  /** What some accounts have beyond `shared`, one group per distinct set. */
  extras: ModelSetGroup<T>[];
  /** Accounts whose list is still loading or failed. */
  missing: T[];
}

/**
 * Splits per-account model lists into what every account shares and what each
 * account adds, so a card lists the common models once. Accounts with the
 * same additions are grouped together. `models` is null while unknown.
 */
export function summarizeModels<T>(
  accounts: readonly T[],
  models: (account: T) => readonly string[] | null
): ModelSummary<T> {
  const loaded: { account: T; list: readonly string[] }[] = [];
  const missing: T[] = [];
  for (const account of accounts) {
    const list = models(account);
    if (list) loaded.push({ account, list });
    else missing.push(account);
  }
  if (loaded.length === 0) return { shared: [], extras: [], missing };

  const sets = loaded.map(({ list }) => new Set(list));
  const shared = [...new Set(loaded[0].list)].filter((id) => sets.every((set) => set.has(id)));
  const sharedSet = new Set(shared);

  const extras = new Map<string, ModelSetGroup<T>>();
  for (const { account, list } of loaded) {
    const own = [...new Set(list)].filter((id) => !sharedSet.has(id));
    if (own.length === 0) continue;
    const signature = [...own].sort().join('\n');
    const group = extras.get(signature);
    if (group) group.members.push(account);
    else extras.set(signature, { members: [account], models: own });
  }
  return { shared, extras: [...extras.values()], missing };
}
