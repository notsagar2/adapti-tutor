// ProgressOverview: streak + total questions solved (chat Q&A + quizzes).
'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { useProgress } from '@/hooks/useProgress';
import { apiClient } from '@/lib/api-client';
import { IconChart, IconFlame, IconTarget } from '@/components/ui/Icons';

interface QuizHistoryItem {
  totalQuestions?: number;
  questions?: unknown[];
}

export function ProgressOverview() {
  const { analytics, isLoading } = useProgress();
  const [quizQuestions, setQuizQuestions] = useState(0);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get<{ quizzes?: QuizHistoryItem[] } | QuizHistoryItem[]>('/quiz/history')
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res) ? res : res.quizzes ?? [];
        const total = list.reduce(
          (sum, q) => sum + (q.totalQuestions ?? q.questions?.length ?? 0),
          0
        );
        setQuizQuestions(total);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const streak = analytics?.streakDays ?? 0;
  const chatQuestions = analytics?.totalMessages ?? 0;
  const questionsSolved = chatQuestions + quizQuestions;

  return (
    <div className="rounded-[2rem] bg-surface-bright border border-outline-variant/60 shadow-premium p-7">
      <div className="flex items-start gap-3">
        <div className="shrink-0 w-10 h-10 rounded-2xl bg-primary-fixed/70 text-primary-container flex items-center justify-center">
          <IconChart />
        </div>
        <div>
          <h3 className="font-headline text-lg font-semibold text-on-surface leading-tight">
            Progress Overview
          </h3>
          <p className="text-xs text-on-surface-variant mt-1">
            Live learning vitals from the backend
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="mt-5 text-sm text-on-surface-variant">
          Loading analytics…
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <Stat
          icon={<IconFlame />}
          label="Streak"
          value={`${streak}d`}
          iconBg="bg-amber-100 text-amber-700"
        />
        <Stat
          icon={<IconTarget />}
          label="Questions Solved"
          value={questionsSolved}
          iconBg="bg-violet-100 text-violet-700"
        />
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  iconBg,
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  iconBg: string;
}) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-2xl bg-surface-container-low border border-outline-variant/50">
      <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center`}>
        {icon}
      </div>
      <div>
        <div className="text-[10px] uppercase tracking-widest text-on-surface-variant font-medium">
          {label}
        </div>
        <div className="mt-0.5 font-headline text-2xl font-semibold text-on-surface tabular-nums">
          {value}
        </div>
      </div>
    </div>
  );
}
