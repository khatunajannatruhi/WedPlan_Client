import { Badge } from '@/components/ui/badge';
import { STATUS_BADGE_MAP } from '@/lib/constants';

export function StatusBadge({ status, className }) {
  const normalized = String(status || '').toLowerCase();
  const cfg = STATUS_BADGE_MAP[normalized] || { label: status || 'Unknown', variant: 'secondary' };
  return (
    <Badge variant={cfg.variant} className={className}>
      {cfg.label}
    </Badge>
  );
}
