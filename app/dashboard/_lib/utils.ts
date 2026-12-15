export const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4090";

export const initials = (name?: string) =>
  (name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
