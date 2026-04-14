import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Tone = 'default' | 'primary' | 'success' | 'warn' | 'danger' | 'info';

const tones: Record<Tone, string> = {
  default: 'bg-surface-container-high text-on-surface',
  primary: 'bg-primary-fixed text-primary-container',
  success: 'bg-emerald-100 text-emerald-700',
  warn: 'bg-amber-100 text-amber-800',
  danger: 'bg-red-100 text-red-700',
  info: 'bg-sky-100 text-sky-800',
};

export function Badge({
  children,
  tone = 'default',
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full',
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export default Badge;
