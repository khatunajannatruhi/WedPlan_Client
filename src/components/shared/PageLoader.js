import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PageLoader({ label = 'Loading...', fullScreen = false, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 text-muted-foreground',
        fullScreen ? 'min-h-[70vh]' : 'py-16',
        className
      )}
    >
      <Loader2 className="h-7 w-7 animate-spin text-primary" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
