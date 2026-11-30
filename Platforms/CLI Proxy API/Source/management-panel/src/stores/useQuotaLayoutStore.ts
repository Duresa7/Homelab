/**
 * Dashboard quota layout, saved in this browser.
 *
 * Column order, column names, hidden columns and balance columns are per
 * provider, so moving Gemini first moves it for every Antigravity account.
 * Card order is one list of providers; row order is per provider. Account
 * nicknames are not here: they are each credential's Note, saved on the server.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { moveId, type QuotaBalanceId } from '@/features/dashboard/quotaLayout';
import { STORAGE_KEY_QUOTA_LAYOUT } from '@/utils/constants';

const key = (provider: string, id: string) => `${provider}|${id}`;

interface QuotaLayoutState {
  /** Provider cards, top to bottom. */
  sectionOrder: string[];
  /** provider -> row keys, top to bottom. */
  rowOrder: Record<string, string[]>;
  /** provider -> window ids in the chosen order. */
  order: Record<string, string[]>;
  /** provider|windowId -> column name. */
  columnNames: Record<string, string>;
  /** provider|windowId -> hidden. */
  hidden: Record<string, boolean>;
  /** provider|balanceId -> shown. */
  balances: Record<string, boolean>;
  /** Compact default column names ("Gemini 5-hour") instead of the provider's full ones. */
  shortNames: boolean;
  /** provider -> models footer open; unset follows the card's default. */
  modelsOpen: Record<string, boolean>;

  moveSection: (ids: string[], id: string, beforeId: string | null) => void;
  moveRow: (provider: string, ids: string[], id: string, beforeId: string | null) => void;
  moveColumn: (provider: string, ids: string[], id: string, beforeId: string | null) => void;
  renameColumn: (provider: string, id: string, name: string) => void;
  toggleColumn: (provider: string, id: string) => void;
  toggleBalance: (provider: string, id: QuotaBalanceId) => void;
  setShortNames: (value: boolean) => void;
  setModelsOpen: (provider: string, open: boolean) => void;
  resetProvider: (provider: string) => void;
}

const withName = (names: Record<string, string>, id: string, name: string) => {
  const next = { ...names };
  const trimmed = name.trim();
  if (trimmed) next[id] = trimmed;
  else delete next[id];
  return next;
};

const withoutProvider = <T>(record: Record<string, T>, provider: string) =>
  Object.fromEntries(Object.entries(record).filter(([k]) => !k.startsWith(`${provider}|`)));

export const columnKey = key;

const LAYOUT_DEFAULTS = {
  sectionOrder: [] as string[],
  rowOrder: {} as Record<string, string[]>,
  order: {} as Record<string, string[]>,
  columnNames: {} as Record<string, string>,
  hidden: {} as Record<string, boolean>,
  balances: {} as Record<string, boolean>,
  shortNames: true,
  modelsOpen: {} as Record<string, boolean>,
};

export const useQuotaLayoutStore = create<QuotaLayoutState>()(
  persist(
    (set) => ({
      ...LAYOUT_DEFAULTS,

      moveSection: (ids, id, beforeId) =>
        set((state) => ({ sectionOrder: moveId(state.sectionOrder, ids, id, beforeId) })),
      moveRow: (provider, ids, id, beforeId) =>
        set((state) => ({
          rowOrder: { ...state.rowOrder, [provider]: moveId(state.rowOrder[provider], ids, id, beforeId) },
        })),
      moveColumn: (provider, ids, id, beforeId) =>
        set((state) => ({
          order: { ...state.order, [provider]: moveId(state.order[provider], ids, id, beforeId) },
        })),
      renameColumn: (provider, id, name) =>
        set((state) => ({ columnNames: withName(state.columnNames, key(provider, id), name) })),
      toggleColumn: (provider, id) =>
        set((state) => {
          const hidden = { ...state.hidden };
          if (hidden[key(provider, id)]) delete hidden[key(provider, id)];
          else hidden[key(provider, id)] = true;
          return { hidden };
        }),
      toggleBalance: (provider, id) =>
        set((state) => {
          const balances = { ...state.balances };
          if (balances[key(provider, id)]) delete balances[key(provider, id)];
          else balances[key(provider, id)] = true;
          return { balances };
        }),
      setShortNames: (value) => set({ shortNames: value }),
      setModelsOpen: (provider, open) =>
        set((state) => ({ modelsOpen: { ...state.modelsOpen, [provider]: open } })),
      resetProvider: (provider) =>
        set((state) => {
          const order = { ...state.order };
          delete order[provider];
          const rowOrder = { ...state.rowOrder };
          delete rowOrder[provider];
          return {
            order,
            rowOrder,
            columnNames: withoutProvider(state.columnNames, provider),
            hidden: withoutProvider(state.hidden, provider),
            balances: withoutProvider(state.balances, provider),
          };
        }),
    }),
    {
      name: STORAGE_KEY_QUOTA_LAYOUT,
      // v2 dropped browser-side account nicknames for the credential's Note.
      version: 2,
      migrate: (persisted) => {
        const { accountNames: _dropped, ...rest } = (persisted ?? {}) as Record<string, unknown>;
        void _dropped;
        return { ...LAYOUT_DEFAULTS, ...rest } as typeof LAYOUT_DEFAULTS;
      },
      partialize: ({
        sectionOrder,
        rowOrder,
        order,
        columnNames,
        hidden,
        balances,
        shortNames,
        modelsOpen,
      }) => ({
        sectionOrder,
        rowOrder,
        order,
        columnNames,
        hidden,
        balances,
        shortNames,
        modelsOpen,
      }),
    }
  )
);
