"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { FaCheck, FaChevronDown } from "react-icons/fa6";

export interface DropdownOption<T extends string = string> {
  value: T;
  label: string;
  /** Tailwind background class for a small status dot, e.g. "bg-emerald-500" */
  dot?: string;
  icon?: ReactNode;
}

interface DropdownProps<T extends string> {
  value: T | "";
  onChange: (value: T) => void;
  options: DropdownOption<T>[];
  placeholder?: string;
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  className?: string;
  title?: string;
  ariaLabel?: string;
  /** Keep focus/selection where it is (for toolbars acting on a text selection). */
  preserveSelection?: boolean;
}

const SIZE_CLASSES = {
  sm: "h-8 rounded-lg px-2.5 text-[12.5px]",
  md: "h-10 rounded-xl px-3.5 text-[13px]",
  lg: "h-11 rounded-xl px-3.5 text-[13px]",
};

const MENU_MAX_HEIGHT = 280;
const ITEM_HEIGHT = 36;

export default function Dropdown<T extends string>({
  value,
  onChange,
  options,
  placeholder = "Select…",
  size = "md",
  fullWidth = false,
  className = "",
  title,
  ariaLabel,
  preserveSelection = false,
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const [pos, setPos] = useState<{ top: number; left: number; width: number; up: boolean } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const selected = options.find((o) => o.value === value);

  const place = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const menuH = Math.min(options.length * ITEM_HEIGHT + 10, MENU_MAX_HEIGHT);
    const up = r.bottom + 6 + menuH > window.innerHeight && r.top - 6 - menuH > 0;
    setPos({
      top: up ? r.top - 6 - menuH : r.bottom + 6,
      left: Math.min(r.left, window.innerWidth - Math.max(r.width, 180) - 8),
      width: r.width,
      up,
    });
  }, [options.length]);

  const openMenu = () => {
    place();
    setHighlight(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setHighlight(-1);
  };

  const choose = (opt: DropdownOption<T>) => {
    onChange(opt.value);
    close();
    if (!preserveSelection) triggerRef.current?.focus();
  };

  // Close on outside click, resize, or page scroll
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      close();
    };
    const onScroll = (e: Event) => {
      if (menuRef.current?.contains(e.target as Node)) return;
      close();
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open]);

  // Keep the highlighted option in view
  useLayoutEffect(() => {
    if (!open || highlight < 0) return;
    const item = menuRef.current?.querySelector<HTMLElement>(`[data-index="${highlight}"]`);
    item?.scrollIntoView({ block: "nearest" });
  }, [open, highlight]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => (h + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => (h - 1 + options.length) % options.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setHighlight(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setHighlight(options.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (options[highlight]) choose(options[highlight]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      close();
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        title={title}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onMouseDown={preserveSelection ? (e) => e.preventDefault() : undefined}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onKeyDown}
        className={`inline-flex items-center justify-between gap-2 border bg-white text-left outline-none transition cursor-pointer ${
          SIZE_CLASSES[size]
        } ${fullWidth ? "w-full" : ""} ${
          open
            ? "border-[#1b4a9c] ring-4 ring-[#1b4a9c]/10"
            : "border-[#ececf1] hover:border-[#c9d7ee] focus-visible:border-[#1b4a9c] focus-visible:ring-4 focus-visible:ring-[#1b4a9c]/10"
        } ${className}`}
      >
        <span className={`flex min-w-0 items-center gap-2 ${selected ? "text-[#18181b]" : "text-[#a1a1aa]"}`}>
          {selected?.dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${selected.dot}`} />}
          {selected?.icon}
          <span className="truncate">{selected ? selected.label : placeholder}</span>
        </span>
        <FaChevronDown
          className={`h-2.5 w-2.5 shrink-0 text-[#a1a1aa] transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open &&
        pos &&
        createPortal(
          <div
            ref={menuRef}
            id={listId}
            role="listbox"
            onMouseDown={preserveSelection ? (e) => e.preventDefault() : undefined}
            style={{ top: pos.top, left: pos.left, minWidth: Math.max(pos.width, 180), maxHeight: MENU_MAX_HEIGHT }}
            className={`fixed z-[100] overflow-y-auto rounded-xl border border-[#ececf1] bg-white p-1 shadow-[0_12px_32px_rgba(15,23,42,0.12)] animate-in fade-in duration-100 ${
              pos.up ? "origin-bottom" : "origin-top"
            }`}
          >
            {options.map((opt, i) => {
              const isSelected = opt.value === value;
              return (
                <div
                  key={opt.value}
                  data-index={i}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlight(i)}
                  onClick={() => choose(opt)}
                  className={`flex h-[34px] items-center justify-between gap-3 rounded-lg px-3 text-[13px] cursor-pointer ${
                    i === highlight ? "bg-[#f4f7fb]" : ""
                  } ${isSelected ? "font-medium text-[#1b4a9c]" : "text-[#18181b]"}`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {opt.dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${opt.dot}`} />}
                    {opt.icon}
                    <span className="truncate">{opt.label}</span>
                  </span>
                  {isSelected && <FaCheck className="h-2.5 w-2.5 shrink-0 text-[#1b4a9c]" />}
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
}
