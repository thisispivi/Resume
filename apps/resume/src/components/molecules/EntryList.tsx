import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2, Undo2 } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/atoms/Button";

// Mirror $ease-out and the fast/normal durations in styles/base/_variables.scss.
const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const ENTER_MS = 150;
const SHIFT_MS = 250;

/** Positions before a list change, and where each row's content came from (-1 for new rows). */
interface PendingShift {
  tops: number[];
  sourceOf: (index: number) => number;
}

interface EntryListProps<T extends object> {
  entries: T[];
  onChange: (entries: T[]) => void;
  /** Blank entry appended by the add button. */
  emptyEntry: T;
  /** Collapsed label for an entry; falls back to a numbered placeholder when empty. */
  getHeader: (entry: T) => string;
  renderFields: (entry: T, onFieldChange: (key: string, value: unknown) => void) => ReactNode;
  addLabel: string;
  emptyMessage: string;
}

/**
 * Repeatable list of collapsible entries with add, remove, and reorder actions.
 *
 * Resume entries carry no stable id, so the list is keyed by index. That makes
 * the expanded panel positional rather than tied to an entry, which is why the
 * disclosure is controlled here and moved alongside the entry it belongs to —
 * leaving `<details>` to manage its own state would expand the wrong row after
 * a reorder. One entry is open at a time, which also keeps long lists readable.
 */
function EntryList<T extends object>({
  addLabel,
  emptyEntry,
  emptyMessage,
  entries,
  getHeader,
  onChange,
  renderFields,
}: EntryListProps<T>) {
  const { t } = useTranslation();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const [removed, setRemoved] = useState<{ entry: T; index: number; remaining: T[] } | null>(null);
  const undo = removed?.remaining === entries ? removed : null;
  const undoRef = useRef<HTMLButtonElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const itemsRef = useRef<(HTMLDivElement | null)[]>([]);
  const pendingShiftRef = useRef<PendingShift | null>(null);
  const focusIndexRef = useRef<number | null>(null);

  // Rows are keyed by index, so the DOM stays put while content moves: slide
  // each row from where its content used to be (FLIP) and fade in new ones.
  useLayoutEffect(() => {
    const shift = pendingShiftRef.current;
    pendingShiftRef.current = null;
    if (!shift) return;
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    itemsRef.current.slice(0, entries.length).forEach((item, index) => {
      if (!item) return;
      const source = shift.sourceOf(index);
      if (source < 0) {
        item.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ENTER_MS, easing: EASE_OUT });
        return;
      }
      const offset = shift.tops[source] - item.getBoundingClientRect().top;
      if (isReduced || !offset) return;
      item.animate([{ transform: `translateY(${String(offset)}px)` }, { transform: "none" }], {
        duration: SHIFT_MS,
        easing: EASE_OUT,
      });
    });
  }, [entries]);

  const recordShift = (sourceOf: PendingShift["sourceOf"]) => {
    pendingShiftRef.current = {
      sourceOf,
      tops: itemsRef.current
        .slice(0, entries.length)
        .map((item) => item?.getBoundingClientRect().top ?? 0),
    };
  };

  // Waits for the entry to be in the page, open, before moving into it.
  useEffect(() => {
    const index = focusIndexRef.current;
    if (index === null || !itemsRef.current[index]) return;
    focusIndexRef.current = null;
    itemsRef.current[index]
      .querySelector<HTMLElement>(".entry-list__body :is(input, textarea)")
      ?.focus();
  }, [entries]);

  useEffect(() => {
    if (undo) undoRef.current?.focus();
  }, [undo]);

  const handleUndo = () => {
    if (!undo) return;
    const restored = [...entries];
    restored.splice(undo.index, 0, undo.entry);
    recordShift((index) => {
      if (index === undo.index) return -1;
      return index > undo.index ? index - 1 : index;
    });
    onChange(restored);
    setRemoved(null);
    setOpenIndex((current) => (current !== null && current >= undo.index ? current + 1 : current));
    addRef.current?.focus();
  };

  const handleAdd = () => {
    recordShift((index) => (index === entries.length ? -1 : index));
    onChange([...entries, structuredClone(emptyEntry)]);
    setOpenIndex(entries.length);
    focusIndexRef.current = entries.length;
  };

  const handleRemove = (index: number) => {
    const remaining = entries.filter((_, position) => position !== index);
    recordShift((position) => (position >= index ? position + 1 : position));
    setRemoved({ entry: entries[index], index, remaining });
    onChange(remaining);
    setOpenIndex((current) => {
      if (current === null || current === index) return null;
      return current > index ? current - 1 : current;
    });
  };

  const handleMove = (index: number, offset: number) => {
    const target = index + offset;
    if (target < 0 || target >= entries.length) return;

    const next = [...entries];
    [next[index], next[target]] = [next[target], next[index]];
    recordShift((position) => {
      if (position === index) return target;
      if (position === target) return index;
      return position;
    });
    onChange(next);

    setOpenIndex((current) => {
      if (current === index) return target;
      if (current === target) return index;
      return current;
    });
  };

  const handleFieldChange = (index: number, key: string, value: unknown) => {
    const next = [...entries];
    next[index] = { ...next[index], [key]: value };
    onChange(next);
  };

  return (
    <div className="entry-list">
      {entries.length === 0 ? <p className="entry-list__empty">{emptyMessage}</p> : null}

      {entries.map((entry, index) => (
        <div
          className="entry-list__item"
          key={`entry-${String(index)}`}
          ref={(item) => {
            itemsRef.current[index] = item;
          }}
        >
          <details className="entry-list__details" open={openIndex === index}>
            <summary
              className="entry-list__summary"
              onClick={(event) => {
                // React drives `open`, so suppress the browser's own toggle.
                event.preventDefault();
                setOpenIndex((current) => (current === index ? null : index));
              }}
            >
              <ChevronDown aria-hidden="true" className="entry-list__marker icon icon--sm" />
              <span className="entry-list__title">
                {getHeader(entry) || `${addLabel} ${String(index + 1)}`}
              </span>
            </summary>
            <div className="entry-list__clip">
              <div className="entry-list__body">
                {renderFields(entry, (key, value) => handleFieldChange(index, key, value))}
              </div>
            </div>
          </details>
          <span className="entry-list__actions">
            <button
              aria-label={t("editor.moveUp")}
              className="entry-list__action"
              data-tooltip={t("tips.moveUp")}
              disabled={index === 0}
              onClick={() => handleMove(index, -1)}
              type="button"
            >
              <ArrowUp aria-hidden="true" className="icon icon--sm" />
            </button>
            <button
              aria-label={t("editor.moveDown")}
              className="entry-list__action"
              data-tooltip={t("tips.moveDown")}
              disabled={index === entries.length - 1}
              onClick={() => handleMove(index, 1)}
              type="button"
            >
              <ArrowDown aria-hidden="true" className="icon icon--sm" />
            </button>
            <button
              aria-label={t("editor.remove")}
              className="entry-list__action entry-list__action--danger"
              data-tooltip={t("tips.remove")}
              onClick={() => handleRemove(index)}
              type="button"
            >
              <Trash2 aria-hidden="true" className="icon icon--sm" />
            </button>
          </span>
        </div>
      ))}

      <div
        className={undo ? "entry-list__undo" : "entry-list__undo entry-list__undo--empty"}
        role="status"
      >
        {undo ? (
          <span>
            {t("editor.entryRemoved")}{" "}
            <Button onClick={handleUndo} ref={undoRef} size="sm" variant="ghost">
              <Undo2 aria-hidden="true" className="icon icon--sm" />
              {t("editor.undo")}
            </Button>
          </span>
        ) : null}
      </div>

      <button
        aria-label={t("editor.addItem", { item: addLabel })}
        className="entry-list__add"
        onClick={handleAdd}
        ref={addRef}
        type="button"
      >
        <Plus aria-hidden="true" className="icon icon--sm" />
        {addLabel}
      </button>
    </div>
  );
}

export default EntryList;
