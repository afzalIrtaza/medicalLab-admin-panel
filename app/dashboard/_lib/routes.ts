import type { IconType } from "react-icons";
import {
  FaHouse,
  FaFlask,
  FaCalendarCheck,
  FaUsers,
  FaNewspaper,
  FaCircleQuestion,
  FaFileImport,
} from "react-icons/fa6";
import type { TabType } from "./types";

export interface RouteDef {
  href: string;
  label: string;
  /** Short label for the top header links */
  short: string;
  icon: IconType;
  /** Show in the top header links */
  inHeader?: boolean;
}

/** Single source of truth for every admin page URL, label and icon. */
export const ROUTES: Record<TabType, RouteDef> = {
  overview: { href: "/dashboard", label: "Overview", short: "Dashboard", icon: FaHouse, inHeader: true },
  tests: { href: "/dashboard/tests", label: "Diagnostic tests", short: "Tests", icon: FaFlask, inHeader: true },
  bookings: { href: "/dashboard/bookings", label: "Bookings", short: "Bookings", icon: FaCalendarCheck, inHeader: true },
  users: { href: "/dashboard/patients", label: "Patients", short: "Patients", icon: FaUsers, inHeader: true },
  posts: { href: "/dashboard/posts", label: "Posts", short: "Posts", icon: FaNewspaper, inHeader: true },
  faqs: { href: "/dashboard/faqs", label: "FAQ", short: "FAQ", icon: FaCircleQuestion },
  import: { href: "/dashboard/import", label: "Import data", short: "Import", icon: FaFileImport },
};

export const NAV_ORDER: TabType[] = ["overview", "tests", "bookings", "users", "posts", "faqs", "import"];

/** Find which section a pathname belongs to. */
export function tabForPath(pathname: string): TabType {
  const match = NAV_ORDER.filter((k) => k !== "overview").find(
    (k) => pathname === ROUTES[k].href || pathname.startsWith(ROUTES[k].href + "/")
  );
  return match ?? "overview";
}
