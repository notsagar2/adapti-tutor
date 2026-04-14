// useQuiz hook stub: holds quiz state and answers.
'use client';
import { useState } from 'react';
import type { Quiz } from '../types/quiz';

export const useQuiz = () => {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  return { quiz, setQuiz, currentIndex, setCurrentIndex };
};
