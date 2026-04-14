'use client';

import { Suspense } from 'react';
import QuizExperience from '@/components/quiz/QuizExperience';

export default function QuizPage() {
  return (
    <Suspense fallback={<div className="text-on-surface-variant">Loading quizzes…</div>}>
      <QuizExperience />
    </Suspense>
  );
}
