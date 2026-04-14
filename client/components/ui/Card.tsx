import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  gradient?: boolean;
}

export function Card({ children, className, gradient, ...rest }: Props) {
  return (
    <div
      className={cn(
        'rounded-[2rem] p-6 transition-all',
        gradient
          ? 'bg-luminous-gradient text-white shadow-xl'
          : 'bg-surface-container-lowest shadow-sm border border-outline-variant/50',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mb-4', className)}>{children}</div>;
}

export function CardTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h3 className={cn('font-headline text-lg font-semibold text-on-surface', className)}>{children}</h3>;
}

export function CardSubtitle({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('text-sm text-on-surface-variant mt-1', className)}>{children}</p>;
}

export default Card;
