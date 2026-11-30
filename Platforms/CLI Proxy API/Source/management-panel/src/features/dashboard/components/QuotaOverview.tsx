/**
 * Dashboard quota: one table per provider, one row per credential, loaded
 * automatically.
 *
 * Fetches on first sight and again when the cached state is older than
 * QUOTA_STALE_MS (see useQuotaAutoLoad). Shares the quota store with the quota
 * page, so either page shows what the other already loaded. Card, row and
 * column order, column names, hidden columns and balance columns come from
 * useQuotaLayoutStore (see quotaLayout.ts); account nicknames are notes. Each
 * card ends with the models its credentials serve (useCredentialModels).
 */

import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { IconRefreshCw } from '@/components/ui/icons';
import { useNow } from '@/hooks/useNow';
import { useQuotaLayoutStore, useQuotaStore } from '@/stores';
import type { AuthFileItem } from '@/types';
import { getQuotaCacheKey } from '@/utils/quota/identity';
import { resolveQuotaErrorMessage } from '@/utils/quota';
import { getTypeLabel } from '@/features/authFiles/constants';
import { classifyQuotaFiles, type QuotaFileEntry } from '@/features/quota/logic';
import { QUOTA_ADAPTERS, type QuotaCardState } from '@/features/quota/providers';
import type { QuotaProviderType } from '@/features/quota/providers/types';
import { useQuotaActions } from '@/features/quota/hooks/useQuotaActions';
import { useQuotaAutoLoad } from '@/features/quota/hooks/useQuotaAutoLoad';
import { useQuotaBatchLoader } from '@/features/quota/hooks/useQuotaBatchLoader';
import { useCredentialModels } from '../hooks/useCredentialModels';
import { useDragReorder } from '../hooks/useDragReorder';
import { orderIds, quotaBalanceCells, quotaColumnRows } from '../quotaLayout';
import { QuotaProviderTable, type QuotaTableGroup, type QuotaTableRow } from './QuotaProviderTable';
import styles from './QuotaOverview.module.scss';

interface QuotaOverviewProps {
  files: AuthFileItem[] | null;
  connected: boolean;
  /** Reloads the credential list, e.g. after a nickname (note) is saved. */
  onFilesChanged: () => void;
}

const providerTypeOf = (entry: QuotaFileEntry): string =>
  entry.type === 'plugin'
    ? String(
        entry.file.quotaProvider ??
          entry.file['quota_provider'] ??
          entry.file.provider ??
          entry.file.type ??
          'plugin'
      )
    : entry.type;

const planOf = (type: QuotaProviderType, quota: QuotaCardState | undefined): string | null => {
  if (!quota || quota.status !== 'success') return null;
  const record = quota as unknown as Record<string, unknown>;
  const pick = (value: unknown) => {
    if (typeof value !== 'string' || !value.trim()) return null;
    // "plan_team" / "PLAN_PLUS" -> "team" / "plus"; capitalised in CSS.
    return value
      .trim()
      .replace(/^plan[_\s-]+/i, '')
      .replace(/[_-]+/g, ' ')
      .toLowerCase();
  };
  switch (type) {
    case 'claude':
    case 'codex':
      return pick(record.planType);
    case 'kimi':
      return pick(record.planName);
    case 'antigravity':
    case 'plugin': {
      const subscription = record.subscription as Record<string, unknown> | null | undefined;
      return pick(subscription?.tierName) ?? pick(subscription?.plan);
    }
    case 'meta':
      return pick((record.data as Record<string, unknown> | undefined)?.planName);
    default:
      return null;
  }
};

export function QuotaOverview({ files, connected, onFilesChanged }: QuotaOverviewProps) {
  const { t } = useTranslation();
  const now = useNow(true);
  const shortNames = useQuotaLayoutStore((state) => state.shortNames);
  const setShortNames = useQuotaLayoutStore((state) => state.setShortNames);
  const sectionOrder = useQuotaLayoutStore((state) => state.sectionOrder);
  const moveSection = useQuotaLayoutStore((state) => state.moveSection);

  const entries = useMemo(() => classifyQuotaFiles(files ?? []), [files]);

  const antigravityQuota = useQuotaStore((state) => state.antigravityQuota);
  const claudeQuota = useQuotaStore((state) => state.claudeQuota);
  const codexQuota = useQuotaStore((state) => state.codexQuota);
  const devinQuota = useQuotaStore((state) => state.devinQuota);
  const kimiQuota = useQuotaStore((state) => state.kimiQuota);
  const metaQuota = useQuotaStore((state) => state.metaQuota);
  const pluginQuota = useQuotaStore((state) => state.pluginQuota);
  const xaiQuota = useQuotaStore((state) => state.xaiQuota);

  const quotaByType = useMemo(
    () =>
      ({
        antigravity: antigravityQuota,
        claude: claudeQuota,
        codex: codexQuota,
        devin: devinQuota,
        kimi: kimiQuota,
        meta: metaQuota,
        plugin: pluginQuota,
        xai: xaiQuota,
      }) as unknown as Record<QuotaProviderType, Record<string, QuotaCardState>>,
    [antigravityQuota, claudeQuota, codexQuota, devinQuota, kimiQuota, metaQuota, pluginQuota, xaiQuota]
  );

  const modelNames = useMemo(
    () => entries.filter((entry) => !entry.file.disabled).map((entry) => entry.file.name),
    [entries]
  );
  const modelsOf = useCredentialModels(modelNames, connected && files !== null);

  const { batchLoading, loadQuota } = useQuotaBatchLoader();
  const { refreshQuota } = useQuotaActions(!connected);
  useQuotaAutoLoad(entries, !connected || files === null || batchLoading, loadQuota);

  const refreshAll = useCallback(() => {
    void loadQuota(entries.filter((entry) => !entry.file.disabled));
  }, [entries, loadQuota]);

  const groups = useMemo(() => {
    const byProvider = new Map<string, QuotaTableGroup>();
    for (const entry of entries) {
      const cacheKey = getQuotaCacheKey(entry.file);
      const quota = quotaByType[entry.type][cacheKey];
      const iconType = providerTypeOf(entry);
      // Plugin credentials of different providers get their own tables.
      const provider = entry.type === 'plugin' ? `plugin:${iconType}` : entry.type;
      const row: QuotaTableRow = {
        key: `${entry.type}:${cacheKey}`,
        email: entry.file.email?.trim() || entry.file.name,
        fileName: entry.file.name,
        note: typeof entry.file.note === 'string' ? entry.file.note : '',
        plan: planOf(entry.type, quota),
        status: entry.file.disabled ? 'disabled' : (quota?.status ?? 'idle'),
        error:
          quota?.status === 'error'
            ? resolveQuotaErrorMessage(t, quota.errorStatus, quota.error || t('common.unknown_error'))
            : null,
        columns: quota ? quotaColumnRows(entry.type, quota, t) : [],
        balances: quotaBalanceCells(entry.type, quota, t),
        refresh: () => void refreshQuota(entry.file, QUOTA_ADAPTERS[entry.type]),
      };
      const group = byProvider.get(provider);
      if (group) group.rows.push(row);
      else {
        byProvider.set(provider, {
          provider,
          type: entry.type,
          iconType,
          label: getTypeLabel(t, iconType),
          rows: [row],
        });
      }
    }
    return orderIds(sectionOrder, [...byProvider.keys()]).map((provider) => byProvider.get(provider)!);
  }, [entries, quotaByType, refreshQuota, sectionOrder, t]);

  const sectionIds = groups.map((group) => group.provider);
  const sections = useDragReorder({
    ids: sectionIds,
    kind: 'quota-card',
    axis: 'y',
    onMove: (id, beforeId) => moveSection(sectionIds, id, beforeId),
  });

  const loaded = entries.filter(
    (entry) => quotaByType[entry.type][getQuotaCacheKey(entry.file)]?.status === 'success'
  ).length;

  return (
    <section className={styles.wrap} aria-labelledby="dashboard-quota-title">
      <header className={styles.head}>
        <div className={styles.headCopy}>
          <h2 id="dashboard-quota-title" className={styles.title}>
            {t('quota_summary.title')}
          </h2>
          {entries.length > 0 ? (
            <span className={styles.headMeta}>
              {t('quota_summary.loaded', { loaded, total: entries.length })}
            </span>
          ) : null}
        </div>
        <div className={styles.headActions}>
          <button
            type="button"
            role="switch"
            aria-checked={shortNames}
            className={styles.switch}
            onClick={() => setShortNames(!shortNames)}
          >
            <span className={styles.switchKnob} aria-hidden="true" />
            {t('quota_summary.short_names')}
          </button>
          <button
            type="button"
            className={styles.iconButton}
            onClick={refreshAll}
            disabled={!connected || batchLoading || entries.length === 0}
            title={t('quota_summary.refresh_all')}
            aria-label={t('quota_summary.refresh_all')}
          >
            <IconRefreshCw size={16} className={batchLoading ? styles.spinning : undefined} />
          </button>
          <Link to="/quota" className={styles.headLink}>
            {t('quota_summary.open')}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </header>

      {files === null ? (
        <div className={styles.skeletonPanel}>
          {[0, 1, 2].map((index) => (
            <div key={index} className={styles.skeletonRow}>
              <span className={styles.skeletonBlock} />
              <span className={styles.skeletonBlock} />
            </div>
          ))}
        </div>
      ) : entries.length === 0 ? (
        <p className={styles.empty}>{t('quota_summary.empty')}</p>
      ) : (
        groups.map((group) => (
          <QuotaProviderTable
            key={group.provider}
            group={group}
            nowMs={now}
            connected={connected}
            sections={sections}
            modelsOf={modelsOf}
            onFilesChanged={onFilesChanged}
          />
        ))
      )}
    </section>
  );
}
