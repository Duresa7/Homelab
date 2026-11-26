import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/stores';
import { useHeaderRefresh } from '@/hooks/useHeaderRefresh';
import { formatCompactNumber, formatDateValue, formatPercent } from '@/utils/format';
import { useDashboardOverview } from './hooks/useDashboardOverview';
import { Meter } from './components/Meter';
import { Sparkline } from './components/Sparkline';
import { ThroughputChart } from './components/ThroughputChart';
import { QuotaOverview } from './components/QuotaOverview';
import { providerLabel, splitWindowMinutes, toneForSuccessRate, type MeterTone } from './utils';
import styles from './dashboard.module.scss';

const DASH = '—';

/** KPI 卡左上角色签：有语义色调的卡用状态色，其余保持中性 */
const TILE_ACCENTS: Record<MeterTone, string> = {
  good: 'var(--viz-success)',
  warning: 'var(--amber-color)',
  critical: 'var(--viz-failure)',
  idle: 'var(--text-quaternary)',
};

/** 大数字：六位以内用千分位，再往上压缩，避免撑破排版 */
const formatHeadline = (value: number): string =>
  value < 100_000 ? value.toLocaleString() : formatCompactNumber(value);

export function DashboardPage() {
  const { t, i18n } = useTranslation();
  const serverVersion = useAuthStore((state) => state.serverVersion);
  const serverBuildDate = useAuthStore((state) => state.serverBuildDate);

  const {
    connectionStatus,
    connected,
    config,
    authFiles,
    counts,
    traffic,
    providers,
    credentials,
    refresh,
  } = useDashboardOverview();

  useHeaderRefresh(refresh, connected);

  const windowLabel = useMemo(() => {
    if (traffic.windowMinutes <= 0) return DASH;
    const { hours, minutes } = splitWindowMinutes(traffic.windowMinutes);
    if (hours === 0) return t('dashboard.window_m', { minutes });
    if (minutes === 0) return t('dashboard.window_h', { hours });
    return t('dashboard.window_hm', { hours, minutes });
  }, [traffic.windowMinutes, t]);

  const routingStrategy = useMemo(() => {
    const raw = config?.routingStrategy?.trim() ?? '';
    if (!raw) return DASH;
    if (raw === 'round-robin') return t('basic_settings.routing_strategy_round_robin');
    if (raw === 'weighted-round-robin') {
      return t('basic_settings.routing_strategy_weighted_round_robin');
    }
    if (raw === 'fill-first') return t('basic_settings.routing_strategy_fill_first');
    return raw;
  }, [config?.routingStrategy, t]);

  const unknownProviderLabel = t('dashboard.provider_unknown');
  const successRateTone = toneForSuccessRate(traffic.successRate);

  /** 标题是算出来的判词，不是写死的口号；句尾句号充当状态灯 */
  const verdict = useMemo(() => {
    if (!connected) {
      return connectionStatus === 'connecting'
        ? { key: 'hero_verdict_connecting', accent: 'var(--amber-color)' }
        : { key: 'hero_verdict_offline', accent: 'var(--text-quaternary)' };
    }
    if (traffic.total === 0 || traffic.successRate === null) {
      return { key: 'hero_verdict_idle', accent: 'var(--text-quaternary)' };
    }
    const keyByTone: Record<MeterTone, string> = {
      good: 'hero_verdict_good',
      warning: 'hero_verdict_warning',
      critical: 'hero_verdict_critical',
      idle: 'hero_verdict_idle',
    };
    return { key: keyByTone[successRateTone], accent: TILE_ACCENTS[successRateTone] };
  }, [connected, connectionStatus, traffic.total, traffic.successRate, successRateTone]);

  const connectionLabel = t(
    connectionStatus === 'connected'
      ? 'common.connected'
      : connectionStatus === 'connecting'
        ? 'common.connecting'
        : 'common.disconnected'
  );
  const versionLabel = serverVersion ? `v${serverVersion.trim().replace(/^[vV]+/, '')}` : null;
  const statusMeta = [connectionLabel, versionLabel, windowLabel !== DASH ? windowLabel : null]
    .filter(Boolean)
    .join(' · ');

  const statTiles = [
    {
      key: 'requests',
      label: t('dashboard.hero_requests_label'),
      value: connected ? formatHeadline(traffic.total) : DASH,
      hint: t('dashboard.hero_window_meta', { window: windowLabel }),
      meter: null,
      tone: undefined,
      split: traffic.total > 0,
    },
    {
      key: 'success',
      label: t('dashboard.success_rate'),
      value: traffic.successRate === null ? DASH : formatPercent(traffic.successRate),
      hint: t('dashboard.stat_success_hint', { total: traffic.total.toLocaleString() }),
      meter: traffic.successRate,
      tone: successRateTone,
    },
    {
      key: 'credentials',
      label: t('dashboard.stat_credentials'),
      value: credentials ? credentials.total.toLocaleString() : DASH,
      hint: credentials
        ? t('dashboard.stat_credentials_hint', {
            active: credentials.active,
            disabled: credentials.disabled + credentials.unavailable,
          })
        : t('dashboard.stat_credentials_empty'),
      meter:
        credentials && credentials.total > 0
          ? (credentials.active / credentials.total) * 100
          : null,
      tone: undefined,
    },
    {
      key: 'providerKeys',
      label: t('dashboard.stat_provider_keys'),
      value: counts.providerKeys === null ? DASH : counts.providerKeys.toLocaleString(),
      hint: t('dashboard.stat_provider_keys_hint'),
      meter: null,
      tone: undefined,
    },
    {
      key: 'models',
      label: t('dashboard.stat_models'),
      value: counts.models === null ? DASH : counts.models.toLocaleString(),
      hint: t('dashboard.stat_models_hint'),
      meter: null,
      tone: undefined,
    },
  ];

  const runtimeRows: Array<{ label: string; value: string; mono?: boolean }> = [
    { label: t('dashboard.runtime_routing'), value: routingStrategy },
    { label: t('dashboard.runtime_retry'), value: String(config?.requestRetry ?? 0) },
    {
      label: t('dashboard.runtime_management_keys'),
      value: counts.managementKeys === null ? DASH : String(counts.managementKeys),
    },
    { label: t('dashboard.runtime_version'), value: serverVersion?.trim() || DASH },
    {
      label: t('dashboard.runtime_build'),
      value: formatDateValue(serverBuildDate, i18n.language) || DASH,
    },
    { label: t('dashboard.runtime_proxy'), value: config?.proxyUrl?.trim() || DASH, mono: true },
  ];

  const runtimeToggles = config
    ? [
        { label: t('dashboard.runtime_debug'), on: Boolean(config.debug) },
        { label: t('dashboard.runtime_file_logging'), on: Boolean(config.loggingToFile) },
        { label: t('dashboard.runtime_request_log'), on: Boolean(config.requestLog) },
        { label: t('dashboard.runtime_ws_auth'), on: Boolean(config.wsAuth) },
        { label: t('dashboard.runtime_model_prefix'), on: Boolean(config.forceModelPrefix) },
      ]
    : [];

  const verdictTone = !connected
    ? connectionStatus === 'connecting'
      ? 'warning'
      : 'offline'
    : traffic.total === 0 || traffic.successRate === null
      ? 'idle'
      : successRateTone;

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.pageHeading}>
          <h1 className={styles.pageTitle}>{t('nav.dashboard')}</h1>
          <p className={styles.pageMeta}>
            <span className={styles.verdict} data-tone={verdictTone}>
              <i className={styles.verdictDot} style={{ background: verdict.accent }} />
              {t(`dashboard.${verdict.key}`)}
            </span>
            <span className={styles.pageMetaText}>{statusMeta}</span>
          </p>
        </div>
        <div className={styles.pageActions}>
          <Link to="/logs" className="btn btn-secondary btn-sm">
            <span>{t('dashboard.cta_inspect_logs')}</span>
          </Link>
          <Link to="/ai-providers" className="btn btn-primary btn-sm">
            <span>{t('dashboard.cta_manage_providers')}</span>
          </Link>
        </div>
      </header>

      {/* ---------- Quota: loads on arrival ---------- */}
      <QuotaOverview files={authFiles} connected={connected} onFilesChanged={() => void refresh()} />

      {/* ---------- KPI strip ---------- */}
      <section className={styles.kpis} aria-label={t('dashboard.stats_aria')}>
        {statTiles.map((tile) => (
          <article key={tile.key} className={styles.kpi}>
            <span className={styles.kpiLabel}>
              {tile.tone ? (
                <i className={styles.kpiDot} style={{ background: TILE_ACCENTS[tile.tone] }} />
              ) : null}
              {tile.label}
            </span>
            <strong className={styles.kpiValue}>{tile.value}</strong>
            {'split' in tile && tile.split ? (
              <div className={styles.ratioBar} aria-hidden="true">
                {traffic.totalSuccess > 0 && (
                  <span
                    className={`${styles.ratioSegment} ${styles.splitSuccess}`}
                    style={{ flexGrow: traffic.totalSuccess }}
                  />
                )}
                {traffic.totalFailure > 0 && (
                  <span
                    className={`${styles.ratioSegment} ${styles.splitFailure}`}
                    style={{ flexGrow: traffic.totalFailure }}
                  />
                )}
              </div>
            ) : tile.meter !== null && tile.meter !== undefined ? (
              <Meter
                value={tile.meter}
                tone={tile.tone}
                ariaLabel={tile.label}
                className={styles.kpiMeter}
              />
            ) : (
              <span className={styles.kpiSpacer} aria-hidden="true" />
            )}
            <span className={styles.kpiHint}>{tile.hint}</span>
          </article>
        ))}
      </section>

      <div className={styles.grid}>
        {/* ---------- Traffic ---------- */}
        <section className={`${styles.panel} ${styles.span2}`}>
          <header className={styles.panelHead}>
            <h2 className={styles.panelTitle}>{t('dashboard.traffic_eyebrow')}</h2>
            <span className={styles.panelHeadNote}>
              {t('dashboard.hero_window_meta', { window: windowLabel })}
            </span>
          </header>
          <div className={styles.chartWrap}>
            <ThroughputChart traffic={traffic} />
          </div>
        </section>

        {/* ---------- Credential health ---------- */}
        <section className={styles.panel}>
          <header className={styles.panelHead}>
            <h2 className={styles.panelTitle}>{t('dashboard.health_title')}</h2>
            <Link to="/auth-files" className={styles.panelLink}>
              {t('dashboard.health_link')}
              <span aria-hidden="true">→</span>
            </Link>
          </header>
          {!credentials || credentials.total === 0 ? (
            <p className={styles.emptyNote}>{t('dashboard.health_empty')}</p>
          ) : (
            <div className={styles.panelBody}>
              <div className={styles.healthHeadline}>
                <strong>{credentials.active.toLocaleString()}</strong>
                <span>/ {credentials.total.toLocaleString()}</span>
              </div>
              <div className={styles.healthBar}>
                {credentials.active > 0 && (
                  <span
                    className={`${styles.healthSegment} ${styles.healthActive}`}
                    style={{ flexGrow: credentials.active }}
                  />
                )}
                {credentials.unavailable > 0 && (
                  <span
                    className={`${styles.healthSegment} ${styles.healthUnavailable}`}
                    style={{ flexGrow: credentials.unavailable }}
                  />
                )}
                {credentials.disabled > 0 && (
                  <span
                    className={`${styles.healthSegment} ${styles.healthDisabled}`}
                    style={{ flexGrow: credentials.disabled }}
                  />
                )}
              </div>
              <ul className={styles.healthLegend}>
                <li>
                  <i className={`${styles.healthKey} ${styles.healthActive}`} aria-hidden="true" />
                  {t('dashboard.health_active')}
                  <b>{credentials.active.toLocaleString()}</b>
                </li>
                <li>
                  <i
                    className={`${styles.healthKey} ${styles.healthUnavailable}`}
                    aria-hidden="true"
                  />
                  {t('dashboard.health_unavailable')}
                  <b>{credentials.unavailable.toLocaleString()}</b>
                </li>
                <li>
                  <i
                    className={`${styles.healthKey} ${styles.healthDisabled}`}
                    aria-hidden="true"
                  />
                  {t('dashboard.health_disabled')}
                  <b>{credentials.disabled.toLocaleString()}</b>
                </li>
              </ul>
              <div className={styles.typeBreakdown}>
                <span className={styles.subLabel}>{t('dashboard.health_by_type')}</span>
                <ul className={styles.typeList}>
                  {credentials.byType.map((entry) => (
                    <li key={entry.type} className={styles.typeRow}>
                      <span>{providerLabel(entry.type, unknownProviderLabel)}</span>
                      <b>{entry.count.toLocaleString()}</b>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>

        {/* ---------- Provider fleet ---------- */}
        <section className={`${styles.panel} ${styles.span2}`}>
          <header className={styles.panelHead}>
            <h2 className={styles.panelTitle}>{t('dashboard.fleet_eyebrow')}</h2>
            <span className={styles.panelHeadNote}>{t('dashboard.fleet_description')}</span>
          </header>
          {providers.length === 0 ? (
            <p className={styles.emptyNote}>{t('dashboard.fleet_empty')}</p>
          ) : (
            <div className={styles.fleetTable} role="table">
              <div className={`${styles.fleetRow} ${styles.fleetHeadRow}`} role="row">
                <span role="columnheader">{t('dashboard.health_by_type')}</span>
                <span role="columnheader" className={styles.fleetSparkCol}>
                  {windowLabel}
                </span>
                <span role="columnheader" className={styles.num}>
                  {t('dashboard.fleet_requests')}
                </span>
                <span role="columnheader" className={styles.num}>
                  {t('dashboard.success_rate')}
                </span>
              </div>
              {providers.map((provider) => (
                <div key={provider.id} className={styles.fleetRow} role="row">
                  <div className={styles.fleetIdentity} role="cell">
                    <span className={styles.fleetName}>
                      {providerLabel(provider.id, unknownProviderLabel)}
                    </span>
                    <span className={styles.fleetMeta}>
                      {t('dashboard.fleet_credentials', { value: provider.credentials })}
                    </span>
                  </div>
                  <div className={styles.fleetSparkCol} role="cell">
                    <Sparkline
                      points={provider.buckets.map((bucket) => bucket.success + bucket.failed)}
                      ariaLabel={t('dashboard.fleet_spark_label', {
                        provider: providerLabel(provider.id, unknownProviderLabel),
                      })}
                      className={styles.fleetSpark}
                    />
                  </div>
                  <span className={`${styles.num} ${styles.fleetTotal}`} role="cell">
                    {provider.total.toLocaleString()}
                  </span>
                  <div className={styles.fleetRate} role="cell">
                    <span className={styles.fleetRateValue}>
                      {provider.successRate === null ? DASH : formatPercent(provider.successRate)}
                    </span>
                    <Meter
                      value={provider.successRate}
                      ariaLabel={t('dashboard.success_rate')}
                      className={styles.fleetMeter}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ---------- Runtime ---------- */}
        <section className={styles.panel}>
          <header className={styles.panelHead}>
            <h2 className={styles.panelTitle}>{t('dashboard.runtime_eyebrow')}</h2>
            <Link to="/config" className={styles.panelLink}>
              {t('dashboard.runtime_link')}
              <span aria-hidden="true">→</span>
            </Link>
          </header>
          <div className={styles.panelBody}>
            <dl className={styles.specList}>
              {runtimeRows.map((row) => (
                <div key={row.label} className={styles.specRow}>
                  <dt className={styles.specLabel}>{row.label}</dt>
                  <dd className={`${styles.specValue} ${row.mono ? styles.specMono : ''}`}>
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
            {runtimeToggles.length > 0 && (
              <ul className={styles.toggleList}>
                {runtimeToggles.map((toggle) => (
                  <li
                    key={toggle.label}
                    className={`${styles.togglePill} ${toggle.on ? styles.toggleOn : styles.toggleOff}`}
                  >
                    <i aria-hidden="true" />
                    {toggle.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
