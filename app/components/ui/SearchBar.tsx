"use client";

import type { ReactNode } from "react";
import { FaMagnifyingGlass, FaXmark } from "react-icons/fa6";
import Dropdown, { type DropdownOption } from "./Dropdown";

interface SearchFilter {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
}

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Optional dropdown filters shown next to the search box */
  filters?: SearchFilter[];
  /** Anything extra on the right */
  children?: ReactNode;
}

/** Search input with optional Dropdown filters, used above each table. */
export default function SearchBar({ value, onChange, placeholder = "Search…", filters = [], children }: SearchBarProps) {
  return (
    <div className="flex flex-col md:flex-row gap-3 rounded-2xl border border-[#ececf1] bg-white p-3">
      <div className="relative flex-1">
        <FaMagnifyingGlass className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#a1a1aa]" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-10 w-full rounded-xl border border-[#ececf1] bg-white pl-10 pr-9 text-[13px] text-[#18181b] outline-none transition placeholder:text-[#a1a1aa] hover:border-[#c9d7ee] focus:border-[#1b4a9c] focus:ring-4 focus:ring-[#1b4a9c]/10"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[#a1a1aa] hover:bg-[#f4f6fa] hover:text-[#18181b] cursor-pointer"
          >
            <FaXmark className="h-3 w-3" />
          </button>
        )}
      </div>

      {filters.map((f) => (
        <div key={f.label} className="flex items-center gap-2">
          <span className="shrink-0 text-[12px] text-[#71717a]">{f.label}</span>
          <Dropdown
            value={f.value}
            onChange={f.onChange}
            options={f.options}
            ariaLabel={f.label}
            className="min-w-[170px]"
          />
        </div>
      ))}
      {children}
    </div>
  );
}
