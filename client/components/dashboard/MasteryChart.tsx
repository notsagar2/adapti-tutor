// MasteryChart: live mastery bars sourced from /api/profile/analytics.
'use client';
import { useProgress } from '@/hooks/useProgress';
import { IconLayers } from '@/components/ui/Icons';

export function MasteryChart() {
  const { topicsMastered, mastery, isLoading, error } = useProgress();

  return (
    <div className="rounded-[2rem] bg-surface-bright border border-outline-variant/60 shadow-premium p-7">
      <div className="flex items-start gap-3">
        <div className="shrink-0 w-10 h-10 rounded-2xl bg-primary-fixed/70 text-primary-container flex items-center justify-center">
          <IconLayers />
        </div>
        <div>
          <h3 className="font-headline text-lg font-semibold text-on-surface leading-tight">
            Mastery Chart
          </h3>
          <p className="text-xs text-on-surface-variant mt-1">
            Topics you&apos;ve proven you know
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="mt-5 text-sm text-on-surface-variant">Loading mastery data…</div>
      )}

      {error && <div className="mt-5 text-sm text-red-600">{error}</div>}

      {!isLoading && !error && (
        <>
          <div className="mt-6 flex items-baseline gap-2">
            <div className="font-headline text-5xl font-semibold text-on-surface tabular-nums">
              {Math.round(mastery * 100)}%
            </div>
            <div className="text-sm text-on-surface-variant">avg mastery</div>
          </div>

          {topicsMastered.length === 0 ? (
            <div className="mt-6 p-6 rounded-2xl bg-surface-container-low border border-dashed border-outline-variant text-sm text-on-surface-variant">
              No mastery data yet. Tell Adapti &quot;I got it&quot; after learning
              something and it&apos;ll show up here.
            </div>
          ) : (
            <ul className="mt-6 space-y-4">
              {topicsMastered.map((t) => {
                const pct = Math.round((t.masteryLevel || 0) * 100);
                return (
                  <li key={t.topic}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium text-on-surface truncate">
                        {t.topic}
                      </span>
                      <span className="text-xs text-on-surface-variant tabular-nums">
                        {pct}% · {t.evidenceCount}x
                      </span>
                    </div>
                    <div className="h-2 bg-surface-container-high rounded-full overflow-hidden mt-2">
                      <div
                        className={`h-full rounded-full transition-all ${
                          pct >= 70
                            ? 'bg-emerald-400'
                            : pct >= 40
                              ? 'bg-luminous-gradient'
                              : 'bg-amber-300'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
