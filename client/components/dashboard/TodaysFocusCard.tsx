// TodaysFocusCard — the hero card that turns the dashboard from a stats
// screen into a guided-journey entry point. Shows the single next action
// recommended by progressTracker.getNextStep on the backend.
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

type NextStepType =
  | 'continue_session'
  | 'weak_area'
  | 'reinforce'
  | 'refresher'
  | 'fresh_start';

interface NextStep {
  type: NextStepType;
  topic: string;
  subject?: string;
  reason: string;
  cta: string;
  sessionId?: string;
  masteryLevel?: number;
  severity?: 'mild' | 'moderate' | 'severe';
}

const typeLabel: Record<NextStepType, string> = {
  continue_session: '🪐 Resume',
  weak_area: '🎯 Today’s focus',
  reinforce: '🔥 Almost mastered',
  refresher: '🌀 Spaced refresher',
  fresh_start: '✨ Something new',
};

const typeTone: Record<NextStepType, string> = {
  continue_session: 'from-indigo-500 to-violet-600',
  weak_area: 'from-rose-500 to-orange-500',
  reinforce: 'from-amber-400 to-rose-500',
  refresher: 'from-teal-400 to-cyan-500',
  fresh_start: 'from-emerald-400 to-sky-500',
};

export function TodaysFocusCard() {
  const [step, setStep] = useState<NextStep | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { nextStep } = await apiClient.get<{ nextStep: NextStep }>(
          '/profile/next-step'
        );
        if (!cancelled) setStep(nextStep);
      } catch (err: any) {
        if (!cancelled) setError(err?.message || 'Failed to load next step');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading) {
    return (
      <Card className="min-h-[180px] flex items-center justify-center text-sm text-on-surface-variant">
        Calibrating your journey…
      </Card>
    );
  }

  if (error || !step) {
    return (
      <Card className="min-h-[180px] text-sm text-on-surface-variant">
        {error || 'No recommendation right now.'}
      </Card>
    );
  }

  const href =
    step.type === 'continue_session' && step.sessionId
      ? `/chat/${step.sessionId}`
      : `/chat?topic=${encodeURIComponent(step.topic)}`;

  const gradient = typeTone[step.type];
  const pct =
    step.masteryLevel !== undefined ? Math.round(step.masteryLevel * 100) : null;

  return (
    <div
      className={`relative overflow-hidden rounded-[2rem] p-8 text-white shadow-xl bg-gradient-to-br ${gradient}`}
    >
      <div className="relative z-10">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-white/80">
          <span>{typeLabel[step.type]}</span>
          {step.severity && (
            <Badge tone={step.severity === 'severe' ? 'danger' : step.severity === 'moderate' ? 'warn' : 'info'}>
              {step.severity}
            </Badge>
          )}
          {pct !== null && (
            <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-medium">
              {pct}% mastered
            </span>
          )}
        </div>

        <div className="font-headline text-3xl md:text-4xl font-bold mt-3 leading-tight">
          {step.topic}
        </div>

        <p className="mt-3 text-white/95 max-w-xl leading-relaxed">{step.reason}</p>

        <Link href={href} className="inline-block mt-6">
          <button className="px-6 py-3 rounded-full bg-white text-on-surface font-bold shadow-lg hover:scale-105 transition">
            {step.cta}
          </button>
        </Link>
      </div>

      {/* decorative blob */}
      <div className="absolute -right-20 -bottom-20 w-[280px] h-[280px] rounded-full bg-white/10 blur-3xl pointer-events-none" />
    </div>
  );
}
