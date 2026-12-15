import type { ReactNode } from "react";

interface StatusDotProps {
  /** Tailwind background class for the dot, e.g. "bg-emerald-500" */
  color: string;
  children: ReactNode;
  /** Darker text for emphasis */
  strong?: boolean;
  className?: string;
}

/** Small coloured dot followed by plain text — the panel's status style. */
export default function StatusDot({ color, children, strong = false, className = "" }: StatusDotProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-[12.5px] ${strong ? "text-[#18181b]" : "text-[#52525b]"} ${className}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${color}`} />
      {children}
    </span>
  );
}
