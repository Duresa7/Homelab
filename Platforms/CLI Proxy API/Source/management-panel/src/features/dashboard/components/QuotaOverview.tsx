/**
 * Dashboard quota list: one dense row per credential, loaded automatically.
 *
 * Fetches on first sight and again when the cached state is older than
 * QUOTA_STALE_MS (see useQuotaAutoLoad). Shares the quota store with the quota
 * page, so either page shows what the other already loaded.
 */

import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { IconRefreshCw } from '@/components/ui/icons';
import { useNow } from '@/hooks/useNow';
import { useQuotaStore, useThemeStore } from '@/stores';
import type { AuthFileItem } from '@/types';
import { getQuotaCacheKey } from '@/utils/quota/identity';
import { getAuthFileIcon, getTypeLabel } from '@/features/authFiles/constants';
import { classifyQuotaFiles, type QuotaFileEntry } from '@/features/quota/logic';
import { QUOTA_ADAPTERS, type QuotaCardState } from '@/features/quota/providers';
import type { QuotaProviderType } from '@/features/quota/providers/types';
import { useQuotaActions } from '@/features/quota/hooks/useQuotaActions';
import { useQuotaAutoLoad } from '@/features/quota/hooks/useQuotaAutoLoad';
import { useQuotaBatchLoader } from '@/features/quota/hooks/useQuotaBatchLoader';
import { QuotaWindows } from '@/features/quota/components/QuotaWindows';
import styles from './QuotaOverview.module.scss';

interface QuotaOverviewProps {
  files: AuthFileItem[] | null;
  connected: boolean;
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

export function QuotaOverview({ files, connected }: QuotaOverviewProps) {
  const { t } = useTranslation();
  const resolvedTheme = useThemeStore((state) => state.resolvedTheme);
  const now = useNow(true);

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

  const { batchLoading, loadQuota } = useQuotaBatchLoader();
  const { refreshQuota } = useQuotaActions(!connected);
  useQuotaAutoLoad(entries, !connected || files === null || batchLoading, loadQuota);

  const refreshAll = useCallback(() => {
    void loadQuota(entries.filter((entry) => !entry.file.disabled));
  }, [entries, loadQuota]);

  const loaded = entries.filter(
    (entry) => quotaByType[entry.type][getQuotaCacheKey(entry.file)]?.status === 'success'
  ).length;

  return (
    <section className={styles.panel} aria-labelledby="dashboard-quota-title">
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
            className={styles.iconButton}
            onClick={refreshAll}
            disabled={!connected || batchLoading || entries.length === 0}
            title={t('quota_summary.refresh_all')}
            aria-label={t('quota_summary.refresh_all')}
          >
            <IconRefreshCw size={14} className={batchLoading ? styles.spinning : undefined} />
          </button>
          <Link to="/quota" className={styles.headLink}>
            {t('quota_summary.open')}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </header>

      {files === null ? (
        <div className={styles.list}>
          {[0, 1, 2].map((index) => (
            <div key={index} className={`${styles.row} ${styles.rowSkeleton}`}>
              <span className={styles.skeletonBlock} />
              <span className={styles.skeletonBar} />
            </div>
          ))}
        </div>
      ) : entries.length === 0 ? (
        <p className={styles.empty}>{t('quota_summary.empty')}</p>
      ) : (
        <ul className={styles.list}>
          {entries.map((entry) => {
            const adapter = QUOTA_ADAPTERS[entry.type];
            const cacheKey = getQuotaCacheKey(entry.file);
            const quota = quotaByType[entry.type][cacheKey];
            const status = entry.file.disabled ? 'disabled' : (quota?.status ?? 'idle');
            const providerType = providerTypeOf(entry);
            const icon = getAuthFileIcon(providerType, resolvedTheme);
            const typeLabel = getTypeLabel(t, providerType);
            const name = entry.file.email?.trim() || entry.file.name;
            const plan = planOf(entry.type, quota);

            return (
              <li key={`${entry.type}:${cacheKey}`} className={styles.row} data-status={status}>
                <div className={styles.identity}>
                  <span className={styles.icon} aria-hidden="true">
                    {icon ? <img src={icon} alt="" /> : typeLabel.slice(0, 1)}
                  </span>
                  <span className={styles.identityText}>
                    <span className={styles.name} title={entry.file.name}>
                      {name}
                    </span>
                    <span className={styles.sub}>
                      {typeLabel}
                      {plan ? <span className={styles.plan}>{plan}</span> : null}
                    </span>
                  </span>
                </div>

                <div className={styles.windowsSlot}>
                  <QuotaWindows
                    type={entry.type}
                    quota={quota}
                    disabled={Boolean(entry.file.disabled)}
                    nowMs={now}
                  />
                </div>

                <button
                  type="button"
                  className={styles.iconButton}
                  onClick={() => void refreshQuota(entry.file, adapter)}
                  disabled={!connected || status === 'disabled' || status === 'loading'}
                  title={t('quota_summary.refresh')}
                  aria-label={`${t('quota_summary.refresh')}: ${name}`}
                >
                  <IconRefreshCw
                    size={14}
                    className={status === 'loading' ? styles.spinning : undefined}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
