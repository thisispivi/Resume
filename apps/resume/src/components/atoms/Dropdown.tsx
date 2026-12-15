import { useId, useRef, useState, useEffect, useCallback } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

interface DropdownOption {
  value: string;
  label: string;
  decoration?: ReactNode;
}

interface DropdownProps {
  label: string;
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  icon?: ReactNode;
  selectedLabel?: string;
  /** Short help shown under the label and read with the control. */
  hint?: string;
}

const TYPEAHEAD_DELAY = 700;

function Dropdown({ hint, icon, label, options, selectedLabel, value, onChange }: DropdownProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>();
  // A modal dialog sits in the top layer and makes the rest of the page inert,
  // so a menu opened from inside one must render inside that dialog.
  const [menuHost, setMenuHost] = useState<HTMLElement>();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeaheadRef = useRef({ text: "", time: 0 });
  const listboxId = useId();
  const labelId = useId();
  const hintId = useId();
  const isOpen = activeIndex !== null;
  const isIconTrigger = Boolean(icon);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const optionId = (index: number) => `${listboxId}-${String(index)}`;

  const updatePosition = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMenuStyle({
      position: "fixed",
      top: rect.bottom + 4,
      ...(isIconTrigger
        ? { right: window.innerWidth - rect.right }
        : { left: rect.left, width: rect.width }),
    });
  }, [isIconTrigger]);

  const open = (index = Math.max(0, selectedIndex)) => {
    if (options.length === 0) return;
    setMenuHost(triggerRef.current?.closest("dialog") ?? document.body);
    updatePosition();
    setActiveIndex(index);
  };

  const close = () => {
    setActiveIndex(null);
    typeaheadRef.current.text = "";
  };

  const select = (index: number) => {
    const option = options[index];
    if (option) onChange(option.value);
    close();
  };

  useEffect(() => {
    if (!isOpen) return;
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (activeIndex === null) return;
    listRef.current?.children[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    switch (event.key) {
      case "Enter":
      case " ":
        event.preventDefault();
        if (activeIndex === null) open();
        else select(activeIndex);
        return;
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();
        if (activeIndex === null) {
          open();
          return;
        }
        const offset = event.key === "ArrowDown" ? 1 : -1;
        setActiveIndex(Math.max(0, Math.min(options.length - 1, activeIndex + offset)));
        return;
      }
      case "Home":
      case "End":
        event.preventDefault();
        open(event.key === "Home" ? 0 : options.length - 1);
        return;
      case "Escape":
        if (isOpen) {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
        return;
      case "Tab":
        close();
        return;
    }

    if (event.key.length !== 1) return;
    const letter = event.key.toLocaleLowerCase();
    const previous =
      event.timeStamp - typeaheadRef.current.time < TYPEAHEAD_DELAY
        ? typeaheadRef.current.text
        : "";
    const repeated =
      previous.length > 0 && [...previous].every((character) => character === letter);
    const query = repeated ? letter : previous + letter;
    typeaheadRef.current = { text: query, time: event.timeStamp };
    const start = (activeIndex ?? selectedIndex) + (repeated || !previous ? 1 : 0);

    for (let offset = 0; offset < options.length; offset += 1) {
      const index = (start + offset + options.length) % options.length;
      if (options[index].label.toLocaleLowerCase().startsWith(query)) {
        event.preventDefault();
        open(index);
        return;
      }
    }
  };

  return (
    <div className={isOpen ? "dropdown dropdown--open" : "dropdown"}>
      {isIconTrigger ? null : (
        <span className="dropdown__label" id={labelId}>
          {label}
        </span>
      )}
      {hint ? (
        <p className="text-input__hint" id={hintId}>
          {hint}
        </p>
      ) : null}
      <button
        aria-activedescendant={activeIndex === null ? undefined : optionId(activeIndex)}
        aria-controls={isOpen ? listboxId : undefined}
        aria-describedby={hint ? hintId : undefined}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={isIconTrigger ? label : undefined}
        aria-labelledby={isIconTrigger ? undefined : labelId}
        className={
          isIconTrigger ? "dropdown__trigger dropdown__trigger--icon" : "dropdown__trigger"
        }
        data-tooltip={isIconTrigger ? label : undefined}
        onBlur={close}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={handleKeyDown}
        ref={triggerRef}
        role="combobox"
        type="button"
      >
        {icon ?? (
          <>
            <span className="dropdown__value">
              {options[selectedIndex]?.decoration}
              {options[selectedIndex]?.label ?? selectedLabel}
            </span>
            <ChevronDown aria-hidden="true" className="dropdown__chevron icon icon--sm" />
          </>
        )}
      </button>
      {menuStyle && menuHost
        ? createPortal(
            <ul
              aria-label={isIconTrigger ? label : undefined}
              aria-labelledby={isIconTrigger ? undefined : labelId}
              className={isIconTrigger ? "dropdown__menu dropdown__menu--icon" : "dropdown__menu"}
              data-open={isOpen}
              id={listboxId}
              inert={!isOpen}
              ref={listRef}
              role="listbox"
              style={menuStyle}
            >
              {options.map((option, index) => {
                const isSelected = index === selectedIndex;
                const isHighlighted = index === activeIndex;
                let optionClass = "dropdown__option";
                if (isSelected) optionClass += " dropdown__option--active";
                if (isHighlighted) optionClass += " dropdown__option--highlighted";

                return (
                  <li key={option.value} role="presentation">
                    <button
                      aria-selected={isSelected}
                      className={optionClass}
                      id={optionId(index)}
                      onClick={() => select(index)}
                      onMouseDown={(event) => event.preventDefault()}
                      role="option"
                      tabIndex={-1}
                      type="button"
                    >
                      {option.decoration ? (
                        <span aria-hidden="true">{option.decoration}</span>
                      ) : null}
                      {option.label}
                      {isSelected ? (
                        <Check aria-hidden="true" className="dropdown__check icon icon--sm" />
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>,
            menuHost,
          )
        : null}
    </div>
  );
}

export default Dropdown;
