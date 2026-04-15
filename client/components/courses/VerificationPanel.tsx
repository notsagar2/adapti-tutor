'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { verifyTopic } from '@/hooks/useCourse';
import type { VerifyResult } from '@/types/course';
import { cn } from '@/lib/utils';

interface VerificationPanelProps {
  courseId: string;
  slug: string;
  prompt: string;
  initialStatus: 'active' | 'completed' | 'remediation';
  initialFeedback?: string;
  onVerified: (result: VerifyResult) => void;
}

export const VerificationPanel = ({
  courseId,
  slug,
  prompt,
  initialStatus,
  initialFeedback,
  onVerified,
}: VerificationPanelProps) => {
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<VerifyResult | null>(
    initialFeedback
      ? {
          score: 0,
          verdict: initialStatus,
          feedback: initialFeedback,
          missedConcepts: [],
          unlocked: [],
        }
      : null
  );
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (answer.trim().length < 5) {
      setError('Write at least a sentence or two.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await verifyTopic(courseId, slug, answer);
      setResult(res);
      onVerified(res);
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const verdictConfig = {
    completed: {
      badge: 'bg-emerald-500 text-white',
      border: 'border-emerald-400',
      headline: 'Mastered! 🎉',
      icon: 'verified',
    },
    active: {
      badge: 'bg-primary text-white',
      border: 'border-primary/40',
      headline: 'Close — one more push',
      icon: 'trending_up',
    },
    remediation: {
      badge: 'bg-amber-500 text-white',
      border: 'border-amber-400',
      headline: "Let's revisit this",
      icon: 'refresh',
    },
  } as const;

  const showingResult = !!result && result.score > 0;
  const cfg = showingResult ? verdictConfig[result!.verdict] : null;

  return (
    <div className="relative rounded-3xl border-2 border-primary/20 bg-white/80 backdrop-blur-sm p-6 md:p-8 shadow-[0_30px_80px_-30px_rgba(139,126,232,0.4)]">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-10 h-10 rounded-2xl bg-luminous-gradient flex items-center justify-center shadow-[0_10px_24px_-8px_rgba(139,126,232,0.6)]">
          <span className="material-symbols-outlined text-white text-[22px]">auto_awesome</span>
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-primary-container">
            Proof of Mastery
          </div>
          <div className="font-headline text-lg font-bold text-on-surface">
            Explain in your own words
          </div>
        </div>
      </div>

      <p className="font-body text-base text-on-surface leading-relaxed">{prompt}</p>

      <textarea
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="Type your answer here. A few sentences is usually enough."
        rows={5}
        disabled={submitting}
        className="mt-5 w-full rounded-2xl border border-outline-variant bg-white px-4 py-3 font-body text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-60"
      />

      {error && (
        <div className="mt-2 text-sm text-rose-600">{error}</div>
      )}

      <div className="mt-4 flex items-center justify-between gap-4">
        <span className="text-xs text-on-surface-variant">
          Your answer is evaluated by Gemini against a rubric.
        </span>
        <button
          onClick={submit}
          disabled={submitting || answer.trim().length < 5}
          className="bg-luminous-gradient text-white px-6 py-3 rounded-full text-sm font-bold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100"
        >
          {submitting ? 'Evaluating…' : 'Submit for Review'}
        </button>
      </div>

      <AnimatePresence>
        {showingResult && cfg && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={cn('mt-6 rounded-2xl border-2 p-5', cfg.border)}
          >
            <div className="flex items-center gap-3 mb-3">
              <span className={cn('px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest', cfg.badge)}>
                {result!.verdict}
              </span>
              <span className="font-headline text-lg font-bold text-on-surface">
                {cfg.headline}
              </span>
              <span className="ml-auto font-headline text-2xl font-extrabold text-on-surface">
                {result!.score}
                <span className="text-sm text-on-surface-variant">/100</span>
              </span>
            </div>
            <p className="text-sm text-on-surface leading-relaxed">{result!.feedback}</p>
            {result!.missedConcepts.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {result!.missedConcepts.map((c) => (
                  <span
                    key={c}
                    className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 text-[10px] font-semibold uppercase tracking-widest border border-amber-500/20"
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}
            {result!.unlocked.length > 0 && (
              <div className="mt-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-sm text-emerald-800 font-medium">
                <span className="material-symbols-outlined text-[18px] align-middle mr-1">lock_open</span>
                Unlocked next: <span className="font-bold">{result!.unlocked.join(', ')}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
