'use client';

import { Suspense } from 'react';
import QuizExperience from '@/components/quiz/QuizExperience';

export default function QuizIdPage() {
  return (
    <Suspense fallback={<div className="text-on-surface-variant">Loading quiz…</div>}>
      <QuizExperience />
    </Suspense>
  );
}
