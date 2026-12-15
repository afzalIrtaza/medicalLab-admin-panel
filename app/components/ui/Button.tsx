import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "dark" | "outline" | "ghost" | "icon";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-[#e0232f] text-white hover:bg-[#c41b27] px-4 py-2",
  dark: "bg-[#18181b] text-white hover:bg-[#3f3f46] px-4 py-2",
  outline: "border border-[#ececf1] bg-white text-[#18181b] hover:border-[#c9d7ee] hover:bg-[#f7f9fc] px-4 py-2",
  ghost: "text-[#52525b] hover:bg-[#eef3fb] hover:text-[#18181b] px-3 py-2",
  icon: "h-9 w-9 justify-center border border-[#ececf1] bg-white text-[#52525b] hover:text-[#18181b] hover:border-[#c9d7ee]",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: ReactNode;
}

/** Shared button. `variant="primary"` is the red call-to-action. */
export default function Button({
  variant = "outline",
  icon,
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex shrink-0 items-center gap-2 rounded-xl text-[13px] font-semibold transition disabled:opacity-60 cursor-pointer ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
