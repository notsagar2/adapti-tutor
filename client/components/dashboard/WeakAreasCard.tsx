// WeakAreasCard: live weak areas sourced from /api/profile/analytics.
'use client';
import Link from 'next/link';
import { useProgress } from '@/hooks/useProgress';
import { Badge } from '@/components/ui/Badge';
import { IconAlert, IconBook, IconTarget } from '@/components/ui/Icons';

const severityTone = (sev: string) => {
  if (sev === 'severe') return 'danger' as const;
  if (sev === 'moderate') return 'warn' as const;
  return 'info' as const;
};

export function WeakAreasCard() {
  const { weakAreas, isLoading, error } = useProgress();

  return (
    <div className="rounded-[2rem] bg-surface-bright border border-outline-variant/60 shadow-premium p-7">
      <div className="flex items-start gap-3">
        <div className="shrink-0 w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center">
          <IconAlert />
        </div>
        <div>
          <h3 className="font-headline text-lg font-semibold text-on-surface leading-tight">
            Weak Areas
          </h3>
          <p className="text-xs text-on-surface-variant mt-1">
            Patterns Adapti is watching — live from MongoDB
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="mt-5 text-sm text-on-surface-variant">Loading weak areas…</div>
      )}
      {error && <div className="mt-5 text-sm text-red-600">{error}</div>}

      {!isLoading && !error && weakAreas.length === 0 && (
        <div className="mt-6 p-6 rounded-2xl bg-surface-container-low border border-dashed border-outline-variant text-sm text-on-surface-variant">
          No weak areas yet — keep chatting and Adapti will flag patterns as they
          emerge.
        </div>
      )}

      {!isLoading && !error && weakAreas.length > 0 && (
        <ul className="mt-6 space-y-3">
          {weakAreas.map((w) => {
            const encoded = encodeURIComponent(w.topic);
            return (
              <li
                key={w.topic}
                className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/50"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-on-surface">{w.topic}</span>
                  <Badge tone={severityTone(w.severity)}>{w.severity}</Badge>
                  <span className="text-xs text-on-surface-variant tabular-nums">
                    ×{w.occurrenceCount}
                  </span>
                </div>
                {w.mistakePatterns.length > 0 && (
                  <div className="text-xs text-on-surface-variant mt-1.5 truncate">
                    {w.mistakePatterns.slice(0, 2).join(' · ')}
                  </div>
                )}
                <div className="mt-3 flex gap-2">
                  <Link
                    href={`/courses?topic=${encoded}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-primary-fixed/70 text-primary-container hover:bg-primary-fixed transition-all"
                  >
                    <IconBook size={13} /> Learn
                  </Link>
                  <Link
                    href={`/quiz?topic=${encoded}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-on-surface text-surface-bright hover:opacity-90 transition-all"
                  >
                    <IconTarget size={13} /> Practice
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
