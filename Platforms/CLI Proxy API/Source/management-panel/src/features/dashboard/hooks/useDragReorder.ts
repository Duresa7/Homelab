/**
 * Drag-to-reorder for one list (provider cards, account rows, or columns).
 *
 * An item only becomes draggable while its handle is pressed, so text in it
 * stays selectable and nested lists do not start each other's drags. Each list
 * carries its own data type, so a row cannot be dropped on a column or into
 * another provider's table. The handle also moves its item with the arrow keys.
 */

import { useState, type DragEvent, type KeyboardEvent } from 'react';

interface Options {
  ids: string[];
  /** Separates this list's drags from every other list's. */
  kind: string;
  axis: 'x' | 'y';
  /** Move `id` in front of `beforeId`; null moves it to the end. */
  onMove: (id: string, beforeId: string | null) => void;
}

export function useDragReorder({ ids, kind, axis, onMove }: Options) {
  const [armed, setArmed] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [drop, setDrop] = useState<{ id: string; after: boolean } | null>(null);
  const mime = `application/x-cpa-${kind}`;

  const reset = () => {
    setArmed(null);
    setDragId(null);
    setDrop(null);
  };

  const ours = (event: DragEvent) => dragId !== null && event.dataTransfer.types.includes(mime);

  const moveBy = (id: string, delta: number) => {
    const from = ids.indexOf(id);
    const to = from + delta;
    if (from < 0 || to < 0 || to >= ids.length) return;
    const rest = ids.filter((x) => x !== id);
    onMove(id, rest[to] ?? null);
  };

  const [back, forward] = axis === 'x' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];

  return {
    dragging: (id: string) => dragId === id,
    dropSide: (id: string): 'before' | 'after' | undefined =>
      drop?.id === id && drop.id !== dragId ? (drop.after ? 'after' : 'before') : undefined,
    canMove: (id: string, delta: number) => {
      const to = ids.indexOf(id) + delta;
      return to >= 0 && to < ids.length;
    },

    /** Spread on the element that moves. */
    itemProps: (id: string) => ({
      draggable: armed === id,
      onDragStart: (event: DragEvent<HTMLElement>) => {
        if (armed !== id) return;
        event.stopPropagation();
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData(mime, id);
        setDragId(id);
      },
      onDragOver: (event: DragEvent<HTMLElement>) => {
        if (!ours(event)) return;
        event.preventDefault();
        event.stopPropagation();
        const rect = event.currentTarget.getBoundingClientRect();
        const after =
          axis === 'x'
            ? event.clientX > rect.left + rect.width / 2
            : event.clientY > rect.top + rect.height / 2;
        if (drop?.id !== id || drop.after !== after) setDrop({ id, after });
      },
      onDrop: (event: DragEvent<HTMLElement>) => {
        if (!ours(event)) return;
        event.preventDefault();
        event.stopPropagation();
        if (dragId && drop && drop.id !== dragId) {
          const rest = ids.filter((x) => x !== dragId);
          const at = rest.indexOf(drop.id) + (drop.after ? 1 : 0);
          onMove(dragId, rest[at] ?? null);
        }
        reset();
      },
      onDragEnd: reset,
    }),

    /** Spread on whatever pressing should arm the drag (the handle, or a whole header). */
    armProps: (id: string) => ({
      onPointerDown: () => setArmed(id),
      onPointerUp: () => setArmed(null),
    }),

    /** Spread on the focusable handle. */
    keyProps: (id: string) => ({
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        if (event.key !== back && event.key !== forward) return;
        event.preventDefault();
        moveBy(id, event.key === back ? -1 : 1);
      },
    }),
  };
}
