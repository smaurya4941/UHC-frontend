import { DashboardShell } from "@/components/layout/DashboardShell";

export default function ReceptionLayout({ children }: LayoutProps<"/reception">) {
  return (
    <DashboardShell roles={["receptionist", "admin"]} title="Reception" nav={[{ href: "/reception", label: "Today" }, { href: "/reception/account", label: "My account" }]}>
      {children}
    </DashboardShell>
  );
}
