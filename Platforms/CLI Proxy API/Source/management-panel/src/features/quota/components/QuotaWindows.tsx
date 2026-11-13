/**
 * Compact quota windows for one credential: label, remaining percent, a thin
 * bar and the reset countdown. Shared by the dashboard list and auth-file rows.
 */

import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { resolveQuotaErrorMessage } from '@/utils/quota';
import type { QuotaCardState } from '../providers';
import type { QuotaProviderType } from '../providers/types';
import { formatCountdown, remainingTone, summarizeQuota } from '../summary';
import styles from './QuotaWindows.module.scss';

interface QuotaWindowsProps {
  type: QuotaProviderType;
  quota: QuotaCardState | undefined;
  disabled: boolean;
  nowMs: number;
  maxRows?: number;
}

export function QuotaWindows({ type, quota, disabled, nowMs, maxRows = 4 }: QuotaWindowsProps) {
  const { t } = useTranslation();
  const status = disabled ? 'disabled' : (quota?.status ?? 'idle');
  const rows = quota ? summarizeQuota(type, quota, t, maxRows) : [];

  if (status === 'disabled') {
    return <span className={styles.note}>{t('quota_summary.disabled')}</span>;
  }
  if (status === 'error') {
    return (
      <span className={styles.error}>
        {resolveQuotaErrorMessage(t, quota?.errorStatus, quota?.error || t('common.unknown_error'))}
      </span>
    );
  }
  if (rows.length === 0) {
    if (status === 'loading' || status === 'idle') {
      return (
        <div className={styles.windows} aria-busy="true">
          <span className={styles.skeleton} />
          <span className={styles.skeleton} />
        </div>
      );
    }
    return (
      <Link to="/quota" className={styles.note}>
        {t('quota_summary.no_windows')}
      </Link>
    );
  }

  return (
    <div className={styles.windows} aria-busy={status === 'loading' || undefined}>
      {rows.map((row) => {
        const countdown = formatCountdown(row.resetAtMs, nowMs);
        return (
          <div key={row.id} className={styles.window} data-tone={remainingTone(row.remainingPercent)}>
            <div className={styles.top}>
              <span className={styles.label} title={row.label}>
                {row.label}
              </span>
              <span className={styles.value}>
                {row.remainingPercent === null ? '—' : `${Math.round(row.remainingPercent)}%`}
                {row.remainingPercent === null ? null : <small>{t('quota_summary.left')}</small>}
              </span>
            </div>
            <div className={styles.track}>
              <span className={styles.fill} style={{ width: `${row.remainingPercent ?? 0}%` }} />
            </div>
            <span className={styles.reset}>
              {countdown ? t('quota_summary.resets_in', { time: countdown }) : ' '}
            </span>
          </div>
        );
      })}
    </div>
  );
}
