import { DashboardShell } from '@/components/layout/DashboardShell';

export default function VendorDashboardLayout({ children }) {
  return <DashboardShell allowedRole="vendor">{children}</DashboardShell>;
}
