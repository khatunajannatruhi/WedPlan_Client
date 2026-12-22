import { DashboardShell } from '@/components/layout/DashboardShell';

export default function AdminDashboardLayout({ children }) {
  return <DashboardShell allowedRole="admin">{children}</DashboardShell>;
}
