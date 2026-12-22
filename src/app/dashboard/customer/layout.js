import { DashboardShell } from '@/components/layout/DashboardShell';

export default function CustomerDashboardLayout({ children }) {
  return <DashboardShell allowedRole="customer">{children}</DashboardShell>;
}
