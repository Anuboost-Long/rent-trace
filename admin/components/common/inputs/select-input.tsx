"use client";
import { placeListNear } from "@/utils/floating-position";
import clsx from "clsx";
import { Check, ChevronDown } from "lucide-react";
import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import { ErrorClassName, LabelClassName } from "./config";

// `hint` shows under the label in the list; `group` puts a heading above the first option of each run.
type Option = { value: string; label: string; hint?: string; group?: string };

const LIST_MAX_HEIGHT = 288;

type SelectInputProp = Readonly<{
  name: string;
  label: string;
  options: Option[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  error?: string;
  disabled?: boolean;
  className?: string;
}>;

export default function SelectInput({
  name,
  label,
  options,
  defaultValue,
  value: controlledValue,
  onValueChange,
  error,
  disabled,
  className,
}: SelectInputProp) {
  const id = useId();
  const listId = `${id}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [floatingStyle, setFloatingStyle] = useState<CSSProperties>({});
  const [internalValue, setInternalValue] = useState(
    defaultValue ?? options[0]?.value ?? "",
  );
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const value = controlledValue ?? internalValue;
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const trigger = triggerRef.current;
      const list = listRef.current;
      if (trigger && list) {
        setFloatingStyle(
          placeListNear(trigger, list.scrollHeight + 2, LIST_MAX_HEIGHT),
        );
      }
    };
    place();
    window.addEventListener("resize", place);
    document.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      document.removeEventListener("scroll", place, true);
    };
  }, [open, options.length]);

  const openWindow = () => {
    setActiveIndex(selectedIndex);
    setOpen(true);
  };

  const choose = (index: number) => {
    const next = options[index].value;
    setInternalValue(next);
    onValueChange?.(next);
    setOpen(false);
  };

  const move = (index: number) => {
    const clamped = Math.min(options.length - 1, Math.max(0, index));
    setActiveIndex(clamped);
    document
      .getElementById(`${id}-option-${clamped}`)
      ?.scrollIntoView({ block: "nearest" });
  };

  const typeAhead = (character: string) => {
    const from = open ? activeIndex + 1 : selectedIndex + 1;
    const ordered = [...options.keys()].map(
      (_, step) => (from + step) % options.length,
    );
    const match = ordered.find((index) =>
      options[index].label.toLowerCase().startsWith(character.toLowerCase()),
    );
    if (match === undefined) return;
    if (open) move(match);
    else choose(match);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        if (!open) return openWindow();
        return move(activeIndex + (event.key === "ArrowDown" ? 1 : -1));
      case "Home":
      case "End":
        if (!open) return;
        event.preventDefault();
        return move(event.key === "Home" ? 0 : options.length - 1);
      case "Enter":
      case " ":
        event.preventDefault();
        return open ? choose(activeIndex) : openWindow();
      case "Escape":
        return setOpen(false);
      case "Tab":
        return setOpen(false);
      default:
        if (event.key.length === 1 && !event.metaKey && !event.ctrlKey) {
          typeAhead(event.key);
        }
    }
  };

  return (
    <div
      ref={rootRef}
      className={clsx("relative flex w-full flex-col gap-1.5", className)}
    >
      <label htmlFor={id} className={LabelClassName}>
        {label}
      </label>
      <input type="hidden" name={name} value={value} />
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${id}-option-${activeIndex}` : undefined}
        aria-invalid={error ? true : undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openWindow())}
        onKeyDown={onKeyDown}
        className={clsx(
          "flex h-11 w-full items-center justify-between gap-2 rounded-lg bg-background",
          error ? "border border-error-accent" : "border border-default",
          "px-3 text-left text-base",
          "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-border disabled:opacity-60",
        )}
      >
        <span className="truncate">{options[selectedIndex]?.label}</span>
        <ChevronDown
          aria-hidden
          className={clsx(
            "size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </button>
      <div
        aria-hidden={!open}
        inert={!open}
        style={floatingStyle}
        className={clsx(
          "fixed z-50 transition-opacity duration-150 motion-reduce:transition-none",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={label}
          style={{ maxHeight: floatingStyle.maxHeight }}
          className="overflow-auto overscroll-contain rounded-lg border border-default bg-background p-1 shadow-medium"
        >
          {options.map((option, index) => (
            <Fragment key={option.value}>
              {option.group && option.group !== options[index - 1]?.group && (
                <li
                  role="presentation"
                  className="px-3 pt-2 pb-1 text-caption text-fg-tertiary capitalize first:pt-1"
                >
                  {option.group}
                </li>
              )}
              <li
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={option.value === value}
                onPointerEnter={() => setActiveIndex(index)}
                onClick={() => choose(index)}
                className={clsx(
                  "flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-1.5 text-sm",
                  index === activeIndex && "bg-muted",
                  option.value === value && "font-semibold",
                )}
              >
                <span className="min-w-0">
                  <span className="block break-words">{option.label}</span>
                  {option.hint && (
                    <span className="block text-caption font-normal break-all text-fg-tertiary">
                      {option.hint}
                    </span>
                  )}
                </span>
                {option.value === value && (
                  <Check aria-hidden className="size-4 shrink-0" />
                )}
              </li>
            </Fragment>
          ))}
        </ul>
      </div>
      {error && <p className={ErrorClassName}>{error}</p>}
    </div>
  );
}
