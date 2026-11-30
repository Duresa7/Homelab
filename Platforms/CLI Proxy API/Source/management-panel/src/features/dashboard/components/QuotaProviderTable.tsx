/**
 * One provider's quota card on the dashboard.
 *
 * Columns are the provider's quota windows. Everything moves by its grip: the
 * card itself (up and down among providers), each account row (within the
 * card) and each column (for every account of the provider). A focused grip
 * also moves with the arrow keys. Column headers rename and hide; balance
 * columns are switched on from the card header. An account's nickname is the
 * credential's Note, saved on the server, with the email kept underneath.
 * The card ends with the models its credentials serve: the ones every account
 * has, then what particular accounts add.
 */

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  IconChevronDown,
  IconEye,
  IconEyeOff,
  IconGripVertical,
  IconPencil,
  IconRefreshCw,
} from '@/components/ui/icons';
import { authFilesApi } from '@/services/api';
import { useNotificationStore, useQuotaLayoutStore, useThemeStore } from '@/stores';
import { notifyAuthFilesChanged } from '@/features/authFiles/authFilesEvents';
import { columnKey } from '@/stores/useQuotaLayoutStore';
import { getAuthFileIcon } from '@/features/authFiles/constants';
import type { QuotaProviderType } from '@/features/quota/providers/types';
import { formatCountdown, remainingTone } from '@/features/quota/summary';
import { copyToClipboard } from '@/utils/clipboard';
import type { CredentialModel, CredentialModels } from '../hooks/useCredentialModels';
import { useDragReorder } from '../hooks/useDragReorder';
import {
  QUOTA_BALANCES,
  orderIds,
  summarizeModels,
  type QuotaBalanceCell,
  type QuotaColumnRow,
} from '../quotaLayout';
import styles from './QuotaProviderTable.module.scss';

export interface QuotaTableRow {
  key: string;
  email: string;
  /** Auth file name; the key the note is saved under. */
  fileName: string;
  /** The credential's Note, shown as the nickname. */
  note: string;
  plan: string | null;
  status: 'idle' | 'loading' | 'success' | 'error' | 'disabled';
  error: string | null;
  columns: QuotaColumnRow[];
  balances: QuotaBalanceCell[];
  refresh: () => void;
}

export interface QuotaTableGroup {
  /** Layout scope: the quota type, or plugin:<provider>. */
  provider: string;
  type: QuotaProviderType;
  iconType: string;
  label: string;
  rows: QuotaTableRow[];
}

type Reorder = ReturnType<typeof useDragReorder>;

interface Props {
  group: QuotaTableGroup;
  nowMs: number;
  connected: boolean;
  /** The dashboard's card list, so this card can be dragged among the others. */
  sections: Reorder;
  /** A credential's model list by auth file name. */
  modelsOf: (fileName: string) => CredentialModels;
  /** Reload the credential list after a nickname is saved. */
  onFilesChanged: () => void;
}

export function QuotaProviderTable({
  group,
  nowMs,
  connected,
  sections,
  modelsOf,
  onFilesChanged,
}: Props) {
  const { t } = useTranslation();
  const resolvedTheme = useThemeStore((state) => state.resolvedTheme);
  const { provider } = group;
  const savedOrder = useQuotaLayoutStore((state) => state.order[provider]);
  const savedRows = useQuotaLayoutStore((state) => state.rowOrder[provider]);
  const hidden = useQuotaLayoutStore((state) => state.hidden);
  const balancesOn = useQuotaLayoutStore((state) => state.balances);
  const columnNames = useQuotaLayoutStore((state) => state.columnNames);
  const shortNames = useQuotaLayoutStore((state) => state.shortNames);
  const moveColumn = useQuotaLayoutStore((state) => state.moveColumn);
  const moveRow = useQuotaLayoutStore((state) => state.moveRow);
  const renameColumn = useQuotaLayoutStore((state) => state.renameColumn);
  const toggleColumn = useQuotaLayoutStore((state) => state.toggleColumn);
  const toggleBalance = useQuotaLayoutStore((state) => state.toggleBalance);
  const resetProvider = useQuotaLayoutStore((state) => state.resetProvider);

  // Every window any account reports, first occurrence wins, in layout order.
  const { allIds, columns, hiddenColumns } = useMemo(() => {
    const seen = new Map<string, QuotaColumnRow>();
    for (const row of group.rows) {
      for (const column of row.columns) if (!seen.has(column.id)) seen.set(column.id, column);
    }
    const ids = orderIds(savedOrder, [...seen.keys()]);
    const ordered = ids.map((id) => seen.get(id)!);
    return {
      allIds: ids,
      columns: ordered.filter((column) => !hidden[columnKey(provider, column.id)]),
      hiddenColumns: ordered.filter((column) => hidden[columnKey(provider, column.id)]),
    };
  }, [group.rows, savedOrder, hidden, provider]);

  const rows = useMemo(() => {
    const byKey = new Map(group.rows.map((row) => [row.key, row]));
    return orderIds(savedRows, [...byKey.keys()]).map((key) => byKey.get(key)!);
  }, [group.rows, savedRows]);
  const rowKeys = rows.map((row) => row.key);

  const columnDnd = useDragReorder({
    ids: columns.map((column) => column.id),
    kind: `column-${provider}`,
    axis: 'x',
    onMove: (id, beforeId) => moveColumn(provider, allIds, id, beforeId),
  });
  const rowDnd = useDragReorder({
    ids: rowKeys,
    kind: `row-${provider}`,
    axis: 'y',
    onMove: (id, beforeId) => moveRow(provider, rowKeys, id, beforeId),
  });

  const balanceDefs = QUOTA_BALANCES[group.type] ?? [];
  const balanceColumns = balanceDefs.filter((def) => balancesOn[columnKey(provider, def.id)]);
  const customized =
    Boolean(savedOrder?.length) ||
    Boolean(savedRows?.length) ||
    Object.keys({ ...columnNames, ...hidden, ...balancesOn }).some((k) => k.startsWith(`${provider}|`));

  const columnName = (column: QuotaColumnRow) => {
    const custom = columnNames[columnKey(provider, column.id)];
    return { custom, fallback: shortNames ? column.shortLabel : column.label };
  };

  const dataColumns = columns.length + balanceColumns.length;
  const grid =
    dataColumns > 0
      ? `minmax(240px, 1.2fr) repeat(${dataColumns}, minmax(150px, 1fr)) 32px`
      : 'minmax(240px, 1.2fr) minmax(0, 3fr) 32px';
  const icon = getAuthFileIcon(group.iconType, resolvedTheme);

  return (
    <div
      className={styles.section}
      data-dragging={sections.dragging(provider) || undefined}
      data-drop={sections.dropSide(provider)}
      {...sections.itemProps(provider)}
    >
      <div className={styles.sectionHead}>
        <div className={styles.sectionTitle}>
          <button
            type="button"
            className={`${styles.grip} ${styles.sectionGrip}`}
            aria-label={t('quota_summary.move_card', { name: group.label })}
            title={t('quota_summary.move_card', { name: group.label })}
            {...sections.armProps(provider)}
            {...sections.keyProps(provider)}
          >
            <IconGripVertical size={16} />
          </button>
          <span className={styles.icon} aria-hidden="true">
            {icon ? <img src={icon} alt="" /> : group.label.slice(0, 1)}
          </span>
          <h3>{group.label}</h3>
          <span className={styles.count}>{group.rows.length}</span>
        </div>
        <div className={styles.sectionTools}>
          {hiddenColumns.map((column) => {
            const { custom, fallback } = columnName(column);
            const name = custom || fallback;
            return (
              <button
                key={column.id}
                type="button"
                className={styles.hiddenChip}
                onClick={() => toggleColumn(provider, column.id)}
                title={t('quota_summary.show_column', { name })}
              >
                <IconEyeOff size={13} />
                {name}
              </button>
            );
          })}
          {balanceDefs.map((def) => {
            const on = Boolean(balancesOn[columnKey(provider, def.id)]);
            return (
              <button
                key={def.id}
                type="button"
                role="switch"
                aria-checked={on}
                className={styles.switch}
                onClick={() => toggleBalance(provider, def.id)}
              >
                <span className={styles.switchKnob} aria-hidden="true" />
                {t(def.labelKey)}
              </button>
            );
          })}
          {customized ? (
            <button type="button" className={styles.textButton} onClick={() => resetProvider(provider)}>
              {t('quota_summary.reset_layout')}
            </button>
          ) : null}
        </div>
      </div>

      <div className={styles.scroller}>
        <div className={styles.table} role="table" aria-label={group.label}>
          <div className={`${styles.tr} ${styles.thead}`} style={{ gridTemplateColumns: grid }} role="row">
            <span className={`${styles.th} ${styles.sticky} ${styles.accountHead}`} role="columnheader">
              {t('quota_summary.account')}
            </span>
            {columns.map((column) => {
              const { custom, fallback } = columnName(column);
              return (
                <ColumnHead
                  key={column.id}
                  id={column.id}
                  name={custom || fallback}
                  fallback={fallback}
                  providerName={column.label}
                  renamed={Boolean(custom)}
                  dnd={columnDnd}
                  onRename={(name) => renameColumn(provider, column.id, name === fallback ? '' : name)}
                  onHide={() => toggleColumn(provider, column.id)}
                />
              );
            })}
            {balanceColumns.map((def) => (
              <span key={def.id} className={`${styles.th} ${styles.thBalance}`} role="columnheader">
                {t(def.labelKey)}
              </span>
            ))}
            <span role="columnheader" />
          </div>

          {rows.map((row) => (
            <div
              key={row.key}
              className={styles.tr}
              style={{ gridTemplateColumns: grid }}
              role="row"
              data-status={row.status}
              data-dragging={rowDnd.dragging(row.key) || undefined}
              data-drop={rowDnd.dropSide(row.key)}
              {...rowDnd.itemProps(row.key)}
            >
              <AccountCell row={row} dnd={rowDnd} connected={connected} onSaved={onFilesChanged} />
              <RowCells
                row={row}
                columns={columns}
                balanceIds={balanceColumns.map((def) => def.id)}
                span={dataColumns || 1}
                nowMs={nowMs}
              />
              <button
                type="button"
                className={styles.iconButton}
                onClick={row.refresh}
                disabled={!connected || row.status === 'disabled' || row.status === 'loading'}
                title={t('quota_summary.refresh')}
                aria-label={`${t('quota_summary.refresh')}: ${row.email}`}
              >
                <IconRefreshCw size={15} className={row.status === 'loading' ? styles.spinning : undefined} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <ModelsFooter provider={provider} rows={rows} modelsOf={modelsOf} />
    </div>
  );
}

const MODELS_OPEN_LIMIT = 30;

const accountLabel = (row: QuotaTableRow) => row.note.trim() || row.email;

function ModelsFooter({
  provider,
  rows,
  modelsOf,
}: {
  provider: string;
  rows: QuotaTableRow[];
  modelsOf: (fileName: string) => CredentialModels;
}) {
  const { t } = useTranslation();
  const showNotification = useNotificationStore((state) => state.showNotification);
  const savedOpen = useQuotaLayoutStore((state) => state.modelsOpen[provider]);
  const setModelsOpen = useQuotaLayoutStore((state) => state.setModelsOpen);

  const active = rows.filter((row) => row.status !== 'disabled');
  const details = new Map<string, CredentialModel>();
  const lists = new Map<string, string[] | null>();
  let loading = false;
  for (const row of active) {
    const models = modelsOf(row.fileName);
    if (models === undefined) loading = true;
    if (models) for (const model of models) if (!details.has(model.id)) details.set(model.id, model);
    lists.set(row.key, models && models.length > 0 ? models.map((model) => model.id) : null);
  }
  const summary = summarizeModels(active, (row) => lists.get(row.key) ?? null);
  const failed = summary.missing.filter((row) => modelsOf(row.fileName) !== undefined);
  if (active.length === 0) return null;
  // Long lists (Devin serves 60+) start folded so the card stays short.
  const collapsed = !(savedOpen ?? details.size <= MODELS_OPEN_LIMIT);

  const lines: { key: string; label: string; models: string[] }[] = [];
  if (summary.shared.length > 0) {
    lines.push({
      key: 'shared',
      label:
        active.length === 1
          ? accountLabel(active[0])
          : summary.extras.length === 0 && summary.missing.length === 0
            ? t('quota_summary.models_all')
            : t('quota_summary.models_shared'),
      models: summary.shared,
    });
  }
  for (const extra of summary.extras) {
    lines.push({
      key: extra.members.map((row) => row.key).join('|'),
      label: extra.members.map(accountLabel).join(', '),
      models: extra.models,
    });
  }

  const copy = (id: string) => {
    void copyToClipboard(id).then((ok) => {
      if (ok) showNotification(t('quota_summary.models_copied', { name: id }), 'success');
    });
  };

  return (
    <div className={styles.models}>
      <button
        type="button"
        className={styles.modelsToggle}
        aria-expanded={!collapsed}
        onClick={() => setModelsOpen(provider, collapsed)}
      >
        <IconChevronDown size={14} className={collapsed ? styles.chevronClosed : undefined} />
        {t('quota_summary.models_title')}
        <span className={styles.count}>{details.size}</span>
        {!collapsed && details.size > 0 ? (
          <span className={styles.modelsHint}>{t('quota_summary.models_hint')}</span>
        ) : null}
      </button>
      {collapsed ? null : (
        <div className={styles.modelsBody}>
          {lines.map((line) => (
            <div key={line.key} className={styles.modelsLine}>
              <span className={styles.modelsLabel}>
                {line.key === 'shared' || active.length === 1
                  ? line.label
                  : t('quota_summary.models_also', { names: line.label })}
              </span>
              <span className={styles.modelChips}>
                {line.models.map((id) => {
                  const name = details.get(id)?.displayName;
                  return (
                    <button
                      key={id}
                      type="button"
                      className={styles.modelChip}
                      title={name ? `${name} · ${id}` : id}
                      onClick={() => copy(id)}
                    >
                      {id}
                    </button>
                  );
                })}
              </span>
            </div>
          ))}
          {loading ? <span className={styles.modelsNote}>{t('quota_summary.models_loading')}</span> : null}
          {failed.length > 0 ? (
            <span className={styles.modelsNote}>
              {t('quota_summary.models_none', { names: failed.map(accountLabel).join(', ') })}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}

function RowCells({
  row,
  columns,
  balanceIds,
  span,
  nowMs,
}: {
  row: QuotaTableRow;
  columns: QuotaColumnRow[];
  balanceIds: string[];
  span: number;
  nowMs: number;
}) {
  const { t } = useTranslation();
  const spanStyle = { gridColumn: `span ${span}` };

  if (row.status === 'disabled') {
    return (
      <span className={styles.note} style={spanStyle}>
        {t('quota_summary.disabled')}
      </span>
    );
  }
  if (row.status === 'error') {
    return (
      <span className={styles.error} style={spanStyle}>
        {row.error}
      </span>
    );
  }
  if (row.columns.length === 0 && row.balances.length === 0) {
    if (row.status === 'idle' || row.status === 'loading') {
      return <span className={styles.skeletonCell} style={spanStyle} aria-busy="true" />;
    }
    if (columns.length === 0) {
      return (
        <Link to="/quota" className={styles.note} style={spanStyle}>
          {t('quota_summary.no_windows')}
        </Link>
      );
    }
  }

  const byId = new Map(row.columns.map((column) => [column.id, column]));
  return (
    <>
      {columns.map((column) => {
        const cell = byId.get(column.id);
        if (!cell) {
          return (
            <span key={column.id} className={styles.cell} role="cell">
              <span className={styles.missing}>—</span>
            </span>
          );
        }
        const countdown = formatCountdown(cell.resetAtMs, nowMs);
        return (
          <span
            key={column.id}
            className={styles.cell}
            role="cell"
            data-tone={remainingTone(cell.remainingPercent)}
          >
            <span className={styles.value}>
              {cell.remainingPercent === null ? '—' : `${Math.round(cell.remainingPercent)}%`}
              {cell.remainingPercent === null ? null : <small>{t('quota_summary.left')}</small>}
            </span>
            <span className={styles.track}>
              <span className={styles.fill} style={{ width: `${cell.remainingPercent ?? 0}%` }} />
            </span>
            <span className={styles.reset}>
              {countdown ? t('quota_summary.resets_in', { time: countdown }) : ' '}
            </span>
          </span>
        );
      })}
      {balanceIds.map((id) => {
        const cell = row.balances.find((balance) => balance.id === id);
        return (
          <span key={id} className={`${styles.cell} ${styles.balanceCell}`} role="cell">
            <span className={styles.value}>{cell ? cell.value : '—'}</span>
            <span className={styles.reset}>
              {cell ? (cell.detail ?? ' ') : t('quota_summary.not_reported')}
            </span>
          </span>
        );
      })}
    </>
  );
}

function AccountCell({
  row,
  dnd,
  connected,
  onSaved,
}: {
  row: QuotaTableRow;
  dnd: Reorder;
  connected: boolean;
  onSaved: () => void;
}) {
  const { t } = useTranslation();
  const showNotification = useNotificationStore((state) => state.showNotification);
  const [draft, setDraft] = useState<string | null>(null);
  // Shown while the save is in flight, until the reloaded list carries it.
  const [pending, setPending] = useState<string | null>(null);
  const nickname = (pending ?? row.note).trim();
  const label = nickname || row.email;

  const commit = () => {
    if (draft === null) return;
    const next = draft.trim();
    setDraft(null);
    if (next === row.note.trim()) return;
    setPending(next);
    authFilesApi
      .patchFields(row.fileName, { note: next })
      .then(() => {
        notifyAuthFilesChanged();
        onSaved();
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : '';
        showNotification(`${t('notification.update_failed')}: ${message}`, 'error');
      })
      .finally(() => setPending(null));
  };

  return (
    <div className={`${styles.account} ${styles.sticky}`} role="rowheader">
      <button
        type="button"
        className={`${styles.grip} ${styles.rowGrip}`}
        aria-label={t('quota_summary.move_row', { name: label })}
        title={t('quota_summary.move_row', { name: label })}
        {...dnd.armProps(row.key)}
        {...dnd.keyProps(row.key)}
      >
        <IconGripVertical size={14} />
      </button>
      <div className={styles.accountText}>
        <div className={styles.accountMain}>
          {draft !== null ? (
            <input
              autoFocus
              className={styles.input}
              value={draft}
              placeholder={t('quota_summary.nickname_placeholder')}
              aria-label={t('quota_summary.rename_account')}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={commit}
              onKeyDown={(event) => {
                if (event.key === 'Enter') commit();
                if (event.key === 'Escape') setDraft(null);
              }}
            />
          ) : (
            <span
              className={styles.name}
              title={row.fileName}
              onDoubleClick={() => connected && setDraft(nickname)}
            >
              {label}
            </span>
          )}
          {draft === null && row.plan ? <span className={styles.plan}>{row.plan}</span> : null}
          {draft === null && connected ? (
            <button
              type="button"
              className={styles.hoverTool}
              onClick={() => setDraft(nickname)}
              title={t('quota_summary.rename_account')}
              aria-label={`${t('quota_summary.rename_account')}: ${row.email}`}
            >
              <IconPencil size={13} />
            </button>
          ) : null}
        </div>
        {nickname ? <span className={styles.email}>{row.email}</span> : null}
      </div>
    </div>
  );
}

function ColumnHead({
  id,
  name,
  fallback,
  providerName,
  renamed,
  dnd,
  onRename,
  onHide,
}: {
  id: string;
  name: string;
  fallback: string;
  providerName: string;
  renamed: boolean;
  dnd: Reorder;
  onRename: (name: string) => void;
  onHide: () => void;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft !== null) onRename(draft);
    setDraft(null);
  };

  return (
    <div
      className={styles.th}
      role="columnheader"
      data-draggable={draft === null || undefined}
      data-dragging={dnd.dragging(id) || undefined}
      data-drop={dnd.dropSide(id)}
      title={t('quota_summary.provider_name', { name: providerName })}
      {...dnd.itemProps(id)}
      {...(draft === null ? dnd.armProps(id) : {})}
    >
      <button
        type="button"
        className={styles.grip}
        aria-label={t('quota_summary.move_column', { name })}
        {...dnd.keyProps(id)}
      >
        <IconGripVertical size={14} />
      </button>
      {draft !== null ? (
        <input
          autoFocus
          className={styles.input}
          value={draft}
          placeholder={fallback}
          aria-label={t('quota_summary.rename_column')}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') commit();
            if (event.key === 'Escape') setDraft(null);
          }}
        />
      ) : (
        <span className={styles.thLabel} onDoubleClick={() => setDraft(name)}>
          {name}
          {renamed ? <i className={styles.renamedDot} title={t('quota_summary.renamed')} /> : null}
        </span>
      )}
      {draft === null ? (
        <span className={styles.thTools}>
          <button
            type="button"
            className={styles.hoverTool}
            onClick={() => setDraft(name)}
            title={t('quota_summary.rename_column')}
            aria-label={`${t('quota_summary.rename_column')}: ${name}`}
          >
            <IconPencil size={13} />
          </button>
          <button
            type="button"
            className={styles.hoverTool}
            onClick={onHide}
            title={t('quota_summary.hide_column')}
            aria-label={`${t('quota_summary.hide_column')}: ${name}`}
          >
            <IconEye size={13} />
          </button>
        </span>
      ) : null}
    </div>
  );
}
