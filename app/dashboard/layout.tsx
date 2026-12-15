import type { ReactNode } from "react";
import { AdminProvider } from "./_lib/admin-context";
import AdminShell from "./_components/AdminShell";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AdminProvider>
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}
