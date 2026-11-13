/**
 * Compact quota for an auth-file row. The quota page keeps the full breakdown
 * (plans, reset credits, model groups); rows only show what is left and when it
 * comes back. Loading is automatic (useQuotaAutoLoad on the page).
 */

import { useTranslation } from 'react-i18next';
import { IconRefreshCw } from '@/components/ui/icons';
import { useNow } from '@/hooks/useNow';
import { useQuotaStore } from '@/stores';
import type { AuthFileItem } from '@/types';
import { getQuotaCacheKey } from '@/utils/quota/identity';
import { QuotaWindows } from '@/features/quota/components/QuotaWindows';
import { useQuotaActions } from '@/features/quota/hooks/useQuotaActions';
import { QUOTA_ADAPTERS, type QuotaCardState } from '@/features/quota/providers';
import type { QuotaProviderType, QuotaStore } from '@/features/quota/providers/types';
import styles from './AuthFileQuotaStrip.module.scss';

interface AuthFileQuotaStripProps {
  file: AuthFileItem;
  quotaType: QuotaProviderType;
  disableControls: boolean;
}

export function AuthFileQuotaStrip({ file, quotaType, disableControls }: AuthFileQuotaStripProps) {
  const { t } = useTranslation();
  const now = useNow(true);
  const adapter = QUOTA_ADAPTERS[quotaType];
  const cacheKey = getQuotaCacheKey(file);
  const quota = useQuotaStore(
    (state) => adapter.storeSelector(state as unknown as QuotaStore)[cacheKey]
  ) as QuotaCardState | undefined;
  const { refreshQuota } = useQuotaActions(disableControls);
  const loading = quota?.status === 'loading';

  return (
    <div className={styles.strip}>
      <div className={styles.windows}>
        <QuotaWindows
          type={quotaType}
          quota={quota}
          disabled={Boolean(file.disabled)}
          nowMs={now}
          maxRows={3}
        />
      </div>
      <button
        type="button"
        className={styles.refresh}
        onClick={() => void refreshQuota(file, adapter)}
        disabled={disableControls || Boolean(file.disabled) || loading}
        title={t('quota_summary.refresh')}
        aria-label={t('quota_summary.refresh')}
      >
        <IconRefreshCw size={14} className={loading ? styles.spinning : undefined} />
      </button>
    </div>
  );
}
