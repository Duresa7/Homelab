/**
 * ⌘K / Ctrl+K command palette: jump to any page or run a shell action.
 *
 * Opened from the keyboard many times a day, so it does not animate: it is
 * simply there, and gone on Escape (Emil Kowalski's rule for keyboard UI).
 */

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { scoreCommand } from './commandScore';
import styles from './CommandPalette.module.scss';

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  icon?: ReactNode;
  hint?: string;
  keywords?: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  items: CommandItem[];
  onClose: () => void;
}

export function CommandPalette({ open, items, onClose }: CommandPaletteProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery('');
    setActive(0);
    inputRef.current?.focus();
    return () => returnFocusRef.current?.focus?.();
  }, [open]);

  const results = useMemo(() => {
    if (!query.trim()) return items;
    return items
      .map((item) => ({
        item,
        score: scoreCommand(query, `${item.label} ${item.group} ${item.keywords ?? ''}`),
      }))
      .filter((entry): entry is { item: CommandItem; score: number } => entry.score !== null)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);
  }, [items, query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    node?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  const run = (item: CommandItem | undefined) => {
    if (!item) return;
    onClose();
    item.run();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((index) => (results.length ? (index + 1) % results.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => (results.length ? (index - 1 + results.length) % results.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      run(results[active]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
  };

  // Group headings only when browsing; a filtered list is ranked flat.
  const grouped = !query.trim();
  let lastGroup = '';

  return createPortal(
    <div className={styles.overlay} onMouseDown={onClose}>
      <div
        className={styles.palette}
        role="dialog"
        aria-modal="true"
        aria-label={t('command_palette.title')}
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className={styles.inputRow}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            className={styles.input}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('command_palette.placeholder')}
            role="combobox"
            aria-expanded="true"
            aria-controls="command-palette-list"
            aria-activedescendant={results[active] ? `command-${results[active].id}` : undefined}
            spellCheck={false}
            autoComplete="off"
          />
          <kbd className={styles.kbd}>Esc</kbd>
        </div>
        <div className={styles.list} id="command-palette-list" role="listbox" ref={listRef}>
          {results.length === 0 ? (
            <div className={styles.empty}>{t('command_palette.empty')}</div>
          ) : (
            results.map((item, index) => {
              const heading = grouped && item.group !== lastGroup ? item.group : null;
              lastGroup = item.group;
              return (
                <div key={item.id}>
                  {heading ? <div className={styles.groupLabel}>{heading}</div> : null}
                  <div
                    id={`command-${item.id}`}
                    role="option"
                    aria-selected={index === active}
                    data-index={index}
                    className={styles.item}
                    data-active={index === active || undefined}
                    onMouseMove={() => setActive(index)}
                    onClick={() => run(item)}
                  >
                    <span className={styles.itemIcon}>{item.icon}</span>
                    <span className={styles.itemLabel}>{item.label}</span>
                    {item.hint ? <span className={styles.itemHint}>{item.hint}</span> : null}
                  </div>
                </div>
              );
            })
          )}
        </div>
        <div className={styles.footer}>
          <span>
            <kbd className={styles.kbd}>↑</kbd>
            <kbd className={styles.kbd}>↓</kbd> {t('command_palette.navigate')}
          </span>
          <span>
            <kbd className={styles.kbd}>↵</kbd> {t('command_palette.select')}
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}
