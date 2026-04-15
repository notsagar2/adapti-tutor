// useQuiz: generate, fetch, and submit quizzes against the backend.
'use client';
import { useCallback, useState } from 'react';
import { apiClient } from '../lib/api-client';
import type { Quiz } from '../types/quiz';

interface GenerateOpts {
  source?: 'weak_areas' | 'topic_review' | 'comprehensive';
  topics?: string[];
  count?: number;
  title?: string;
}

interface SubmitResult {
  score: number;
  correct: number;
  total: number;
  results: Array<{
    questionId: string;
    userAnswer: string;
    isCorrect: boolean;
    timeSpent: number;
  }>;
}

export const useQuiz = () => {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmitResult | null>(null);

  const generate = useCallback(async (opts: GenerateOpts = {}) => {
    setIsLoading(true);
    setError(null);
    try {
      const { quiz: created } = await apiClient.post<{ quizId: string; quiz: Quiz }>(
        '/quiz/generate',
        opts
      );
      setQuiz(created);
      setCurrentIndex(0);
      setResult(null);
      return created;
    } catch (err: any) {
      setError(err.message || 'Failed to generate quiz');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const load = useCallback(async (quizId: string) => {
    setIsLoading(true);
    try {
      const { quiz: loaded } = await apiClient.get<{ quiz: Quiz }>(`/quiz/${quizId}`);
      setQuiz(loaded);
      setCurrentIndex(0);
    } catch (err: any) {
      setError(err.message || 'Failed to load quiz');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const submit = useCallback(
    async (quizId: string, answers: string[], timeSpent: number = 0) => {
      setIsLoading(true);
      try {
        const res = await apiClient.post<SubmitResult>(`/quiz/${quizId}/submit`, {
          answers,
          timeSpent,
        });
        setResult(res);
        return res;
      } catch (err: any) {
        setError(err.message || 'Failed to submit quiz');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return {
    quiz,
    setQuiz,
    currentIndex,
    setCurrentIndex,
    isLoading,
    error,
    result,
    generate,
    load,
    submit,
  };
};
