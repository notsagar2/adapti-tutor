'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardTitle, CardSubtitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { apiClient, tokenStore } from '@/lib/api-client';
import { useProgress } from '@/hooks/useProgress';

type PracticeMode = 'quiz' | 'qa';

interface BackendQuestion {
  _id?: string;
  questionText: string;
  questionType: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  targetedWeakArea?: string;
  hint?: string;
}

interface BackendQuiz {
  _id: string;
  title: string;
  mode: PracticeMode;
  topic?: string;
  generatedFrom: string;
  questions: BackendQuestion[];
  totalQuestions: number;
  questionResults?: QAResult[];
}

interface QAResult {
  questionId?: string;
  userAnswer: string;
  isCorrect: boolean;
  aiScore?: number;
  aiFeedback?: string;
}

interface PracticeStats {
  topic: string | null;
  totalSessions: number;
  quizSessions: number;
  qaSessions: number;
  totalAnswered: number;
  totalCorrect: number;
  totalWrong: number;
  byDifficulty: {
    easy: { correct: number; total: number };
    medium: { correct: number; total: number };
    hard: { correct: number; total: number };
  };
  qaAvgScore: number;
}

interface HistoryItem {
  _id: string;
  title: string;
  mode?: PracticeMode;
  score: number;
  totalQuestions: number;
  completedAt?: string;
}

interface QuizSubmitResult {
  score: number;
  correct: number;
  total: number;
}

interface QATurnResponse {
  mode: 'qa';
  done: boolean;
  turn: number;
  evaluation: QAResult;
  nextQuestion?: BackendQuestion;
  avgScore?: number;
  total?: number;
}

type Stage = 'hub' | 'taking-quiz' | 'taking-qa' | 'results-quiz' | 'results-qa';

export default function QuizExperience() {
  const router = useRouter();
  const params = useSearchParams();
  const initialTopic = params.get('topic');

  const { weakAreas, analytics, refresh: refreshProgress } = useProgress();

  const [stage, setStage] = useState<Stage>('hub');
  const [selectedTopic, setSelectedTopic] = useState<string>(initialTopic || '');

  // Quiz (MCQ) state
  const [quiz, setQuiz] = useState<BackendQuiz | null>(null);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [quizResult, setQuizResult] = useState<QuizSubmitResult | null>(null);
  const [explainFor, setExplainFor] = useState<number | null>(null);

  // Q&A state
  const [qaSession, setQaSession] = useState<BackendQuiz | null>(null);
  const [qaTurns, setQaTurns] = useState<
    { question: BackendQuestion; evaluation?: QAResult }[]
  >([]);
  const [qaInput, setQaInput] = useState('');
  const [qaAvg, setQaAvg] = useState<number | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [stats, setStats] = useState<PracticeStats | null>(null);

  // Guest auto-register (mirrors chat)
  useEffect(() => {
    (async () => {
      if (tokenStore.get()) return;
      const rand = Math.random().toString(36).slice(2, 10);
      try {
        const { token } = await apiClient.post<{ token: string }>('/auth/register', {
          email: `guest_${rand}@adapti.local`,
          password: `guest_${rand}_pw`,
          name: 'Guest Learner',
        });
        tokenStore.set(token);
        refreshProgress();
      } catch {}
    })();
  }, [refreshProgress]);

  useEffect(() => {
    (async () => {
      try {
        const { quizzes } = await apiClient.get<{ quizzes: HistoryItem[] }>('/quiz/history');
        setHistory(quizzes);
      } catch {}
    })();
  }, [stage]);

  // Stats refetch — reacts to topic selection so the evaluation is scoped.
  useEffect(() => {
    if (stage !== 'hub') return;
    (async () => {
      try {
        const qs = selectedTopic.trim()
          ? `?topic=${encodeURIComponent(selectedTopic.trim())}`
          : '';
        const res = await apiClient.get<PracticeStats>(`/quiz/stats${qs}`);
        setStats(res);
      } catch {}
    })();
  }, [stage, selectedTopic]);

  // ===== Starters =====
  const startQuiz = async (topic?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const body: any = { mode: 'quiz' };
      if (topic) {
        body.source = 'topic_review';
        body.topics = [topic];
      } else {
        body.source = 'weak_areas';
      }
      const { quiz: created } = await apiClient.post<{ quiz: BackendQuiz }>(
        '/quiz/generate',
        body
      );
      setQuiz(created);
      setAnswers(new Array(created.questions.length).fill(''));
      setIdx(0);
      setQuizResult(null);
      setStage('taking-quiz');
    } catch (err: any) {
      setError(err?.message || 'Failed to generate quiz');
    } finally {
      setIsLoading(false);
    }
  };

  const startQA = async (topic?: string) => {
    const t = topic || selectedTopic || weakAreas[0]?.topic || '';
    if (!t) {
      setError('Pick a topic for Q&A mode first.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const { quiz: created } = await apiClient.post<{ quiz: BackendQuiz }>(
        '/quiz/generate',
        { mode: 'qa', topics: [t] }
      );
      setQaSession(created);
      setQaTurns([{ question: created.questions[0] }]);
      setQaInput('');
      setQaAvg(null);
      setStage('taking-qa');
    } catch (err: any) {
      setError(err?.message || 'Failed to start Q&A session');
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-start from ?topic=... — defaults to quiz mode for backwards compat
  useEffect(() => {
    if (initialTopic && stage === 'hub' && !quiz && !qaSession && !isLoading) {
      setSelectedTopic(initialTopic);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTopic]);

  // ===== Quiz mode interactions =====
  const submitAnswer = (choice: string) => {
    if (!quiz) return;
    const next = [...answers];
    next[idx] = choice;
    setAnswers(next);
    const q = quiz.questions[idx];
    if (choice.trim().toLowerCase() !== q.correctAnswer.trim().toLowerCase()) {
      setExplainFor(idx);
      return;
    }
    advance(next);
  };

  const advance = (current: string[]) => {
    if (!quiz) return;
    if (idx < quiz.questions.length - 1) {
      setIdx(idx + 1);
    } else {
      finishQuiz(current);
    }
  };

  const finishQuiz = async (finalAnswers: string[]) => {
    if (!quiz) return;
    setIsLoading(true);
    try {
      const res = await apiClient.post<QuizSubmitResult>(`/quiz/${quiz._id}/submit`, {
        answers: finalAnswers,
        timeSpent: 0,
      });
      setQuizResult(res);
      setStage('results-quiz');
      refreshProgress();
    } catch (err: any) {
      setError(err?.message || 'Failed to submit quiz');
    } finally {
      setIsLoading(false);
    }
  };

  // ===== Q&A interactions =====
  const submitQATurn = async (finish = false) => {
    if (!qaSession) return;
    const answer = qaInput.trim();
    if (!answer && !finish) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient.post<QATurnResponse>(
        `/quiz/${qaSession._id}/qa-turn`,
        { answer, finish }
      );

      // attach evaluation to current turn
      setQaTurns((prev) => {
        const copy = [...prev];
        const lastIdx = copy.length - 1;
        copy[lastIdx] = { ...copy[lastIdx], evaluation: res.evaluation };
        if (!res.done && res.nextQuestion) {
          copy.push({ question: res.nextQuestion });
        }
        return copy;
      });

      setQaInput('');

      if (res.done) {
        setQaAvg(res.avgScore ?? null);
        setStage('results-qa');
        refreshProgress();
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to submit answer');
    } finally {
      setIsLoading(false);
    }
  };

  const resetHub = () => {
    setStage('hub');
    setQuiz(null);
    setQuizResult(null);
    setQaSession(null);
    setQaTurns([]);
    setQaAvg(null);
    setQaInput('');
    setError(null);
    router.replace('/quiz');
  };

  // ================= HUB STAGE =================
  if (stage === 'hub') {
    return (
      <div className="space-y-8 max-w-5xl mx-auto">
        <div>
          <h1 className="font-headline text-3xl font-bold text-on-surface">Practice Lab</h1>
          <p className="text-on-surface-variant mt-1">
            Two ways to sharpen what you&apos;ve learned — pick the one that fits your mood.
          </p>
          {analytics && (
            <div className="mt-3 flex gap-2 flex-wrap">
              <Badge tone="info">Proficiency: {analytics.proficiencyLevel}</Badge>
              <Badge tone="info">Avg mastery: {Math.round((analytics.avgMastery || 0) * 100)}%</Badge>
              <Badge tone={weakAreas.length > 0 ? 'warn' : 'success'}>
                {weakAreas.length} weak area{weakAreas.length === 1 ? '' : 's'}
              </Badge>
            </div>
          )}
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-red-50 text-red-800 text-sm">{error}</div>
        )}

        {stats && <StatsStrip stats={stats} selectedTopic={selectedTopic} />}

        <Card>
          <CardTitle>🎯 Choose Your Topic</CardTitle>
          <CardSubtitle>
            Pick a weak area, or type any topic. Then select a mode below.
          </CardSubtitle>
          <div className="mt-4">
            <TopicLauncher
              value={selectedTopic}
              onChange={setSelectedTopic}
            />
          </div>
        </Card>

        {weakAreas.length > 0 && (
          <Card>
            <CardTitle>⚡ Your Weak Areas</CardTitle>
            <CardSubtitle>
              Topics Adapti flagged from your chats and past attempts. Pick one to learn or
              practice.
            </CardSubtitle>
            <ul className="mt-4 space-y-3">
              {weakAreas.slice(0, 8).map((w) => {
                const isSelected = selectedTopic === w.topic;
                return (
                  <li
                    key={w.topic}
                    className={`p-4 rounded-2xl border-2 transition-all ${
                      isSelected
                        ? 'border-primary bg-primary-fixed/40'
                        : 'border-outline-variant/40 bg-surface-container-low'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <button
                        onClick={() => setSelectedTopic(w.topic)}
                        className="flex-1 text-left"
                      >
                        <div className="font-medium text-on-surface">{w.topic}</div>
                        <div className="text-xs text-on-surface-variant mt-0.5">
                          {w.mistakePatterns.slice(0, 2).join(' · ') ||
                            'Needs reinforcement'}
                        </div>
                      </button>
                      <Badge
                        tone={
                          w.severity === 'severe'
                            ? 'danger'
                            : w.severity === 'moderate'
                            ? 'warn'
                            : 'info'
                        }
                      >
                        {w.severity}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        href={`/courses?topic=${encodeURIComponent(w.topic)}`}
                        className="flex-1"
                      >
                        <Button variant="outline" className="w-full">
                          📘 Learn more
                        </Button>
                      </Link>
                      <Button
                        className="flex-1"
                        onClick={() => {
                          setSelectedTopic(w.topic);
                          startQuiz(w.topic);
                        }}
                        disabled={isLoading}
                      >
                        🎯 Practice
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <div className="text-3xl">🎮</div>
            <CardTitle>Quiz Mode</CardTitle>
            <CardSubtitle>
              5 fast MCQs. Game-like. Great for reinforcing facts and spotting gaps quickly.
            </CardSubtitle>
            <ul className="mt-4 space-y-1.5 text-xs text-on-surface-variant">
              <li>• Multiple choice, instant feedback</li>
              <li>• Score &gt; 80% → mastery bumped</li>
              <li>• ~3 minutes</li>
            </ul>
            <Button
              className="mt-5 w-full"
              onClick={() => startQuiz(selectedTopic || undefined)}
              disabled={isLoading}
            >
              {isLoading ? 'Generating…' : 'Start Quiz →'}
            </Button>
          </Card>

          <Card>
            <div className="text-3xl">🎙️</div>
            <CardTitle>Q&amp;A Mode</CardTitle>
            <CardSubtitle>
              Socratic interview. Open-ended questions graded on your reasoning, not just recall.
            </CardSubtitle>
            <ul className="mt-4 space-y-1.5 text-xs text-on-surface-variant">
              <li>• Up to 5 adaptive turns</li>
              <li>• Avg AI score &gt; 85% → deep mastery</li>
              <li>• ~8 minutes</li>
            </ul>
            <Button
              className="mt-5 w-full"
              variant="outline"
              onClick={() => startQA(selectedTopic || undefined)}
              disabled={isLoading || (!selectedTopic && weakAreas.length === 0)}
            >
              {isLoading ? 'Starting…' : 'Start Q&A →'}
            </Button>
          </Card>
        </div>

        {history.length > 0 && (
          <Card>
            <CardTitle>🏁 Recent Sessions</CardTitle>
            <CardSubtitle>Your last attempts (live from MongoDB)</CardSubtitle>
            <ul className="mt-4 divide-y divide-outline-variant/40">
              {history.slice(0, 6).map((q) => {
                const pct = Math.round((q.score || 0) * 100);
                return (
                  <li key={q._id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-on-surface flex items-center gap-2">
                        <span>{q.title}</span>
                        <Badge tone="info">{q.mode === 'qa' ? 'Q&A' : 'Quiz'}</Badge>
                      </div>
                      <div className="text-xs text-on-surface-variant">
                        {q.completedAt ? new Date(q.completedAt).toLocaleString() : 'In progress'}
                      </div>
                    </div>
                    <Badge tone={pct >= 70 ? 'success' : pct >= 40 ? 'warn' : 'danger'}>
                      {pct}%
                    </Badge>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}
      </div>
    );
  }

  // ================= QUIZ TAKING =================
  if (stage === 'taking-quiz' && quiz && quiz.questions.length > 0) {
    const q = quiz.questions[idx];
    return (
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-wider text-on-surface-variant">
              {quiz.title}
            </div>
            <div className="font-headline text-2xl font-bold text-on-surface">
              Question {idx + 1} of {quiz.questions.length}
            </div>
          </div>
          <Badge tone={q.difficulty === 'easy' ? 'success' : q.difficulty === 'hard' ? 'danger' : 'warn'}>
            {q.difficulty}
          </Badge>
        </div>

        <div className="h-1.5 bg-surface-container-high rounded-full overflow-hidden mb-6">
          <motion.div
            className="h-full bg-luminous-gradient"
            initial={false}
            animate={{ width: `${((idx + 1) / quiz.questions.length) * 100}%` }}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <Card>
              <div className="font-headline text-xl font-semibold text-on-surface mb-6">
                {q.questionText}
              </div>
              <div className="flex flex-col gap-3">
                {q.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => submitAnswer(opt)}
                    className="text-left p-4 rounded-2xl border-2 border-outline-variant hover:border-primary hover:bg-primary-fixed/50 transition-all"
                  >
                    <span className="inline-block w-7 h-7 rounded-full bg-surface-container-high text-center text-sm font-bold mr-3">
                      {String.fromCharCode(65 + i)}
                    </span>
                    {opt}
                  </button>
                ))}
              </div>
              {q.hint && (
                <div className="mt-5 text-xs text-on-surface-variant">💡 Hint: {q.hint}</div>
              )}
              {q.targetedWeakArea && (
                <div className="mt-2 text-[10px] uppercase tracking-wider text-on-surface-variant">
                  targets: {q.targetedWeakArea}
                </div>
              )}
            </Card>
          </motion.div>
        </AnimatePresence>

        <ExplanationModal
          open={explainFor !== null}
          question={explainFor !== null ? quiz.questions[explainFor] : null}
          chosen={explainFor !== null ? answers[explainFor] : ''}
          onContinue={() => {
            setExplainFor(null);
            advance(answers);
          }}
        />
      </div>
    );
  }

  // ================= QA TAKING =================
  if (stage === 'taking-qa' && qaSession) {
    const lastTurn = qaTurns[qaTurns.length - 1];
    const awaitingAnswer = lastTurn && !lastTurn.evaluation;
    return (
      <div className="max-w-3xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-wider text-on-surface-variant">
              Q&amp;A · {qaSession.topic}
            </div>
            <div className="font-headline text-2xl font-bold text-on-surface">
              Socratic Interview
            </div>
          </div>
          <Badge tone="info">Turn {qaTurns.length} / 5</Badge>
        </div>

        <div className="space-y-4">
          {qaTurns.map((turn, i) => (
            <div key={i} className="space-y-3">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <div className="text-[10px] uppercase tracking-wider text-primary font-bold mb-2">
                    Adapti asks
                  </div>
                  <div className="font-headline text-lg text-on-surface">
                    {turn.question.questionText}
                  </div>
                  {turn.question.hint && !turn.evaluation && (
                    <div className="mt-3 text-xs text-on-surface-variant">
                      💡 {turn.question.hint}
                    </div>
                  )}
                </Card>
              </motion.div>

              {turn.evaluation && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="ml-6"
                >
                  <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/40">
                    <div className="text-[10px] uppercase tracking-wider text-on-surface-variant mb-1">
                      Your answer
                    </div>
                    <div className="text-sm text-on-surface whitespace-pre-wrap">
                      {turn.evaluation.userAnswer || <em>(empty)</em>}
                    </div>
                    <div className="mt-3 pt-3 border-t border-outline-variant/40">
                      <div className="flex items-center justify-between mb-1">
                        <div className="text-[10px] uppercase tracking-wider text-primary font-bold">
                          Interviewer feedback
                        </div>
                        <Badge
                          tone={
                            (turn.evaluation.aiScore ?? 0) >= 85
                              ? 'success'
                              : (turn.evaluation.aiScore ?? 0) >= 70
                              ? 'warn'
                              : 'danger'
                          }
                        >
                          {turn.evaluation.aiScore ?? 0}/100
                        </Badge>
                      </div>
                      <div className="text-sm text-on-surface leading-relaxed">
                        {turn.evaluation.aiFeedback}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          ))}
        </div>

        {awaitingAnswer && (
          <div className="mt-6 sticky bottom-4">
            <Card>
              <div className="text-xs uppercase tracking-wider text-on-surface-variant mb-2">
                Your reasoning
              </div>
              <textarea
                value={qaInput}
                onChange={(e) => setQaInput(e.target.value)}
                disabled={isLoading}
                placeholder="Type your answer — explain the why, not just the what."
                rows={5}
                className="w-full px-4 py-3 rounded-2xl bg-surface-container-lowest border border-outline-variant focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary text-on-surface resize-none"
              />
              <div className="mt-3 flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => submitQATurn(true)}
                  disabled={isLoading || !qaInput.trim()}
                >
                  Submit &amp; finish
                </Button>
                <Button
                  onClick={() => submitQATurn(false)}
                  disabled={isLoading || !qaInput.trim()}
                >
                  {isLoading ? 'Evaluating…' : 'Submit for review →'}
                </Button>
              </div>
            </Card>
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 rounded-2xl bg-red-50 text-red-800 text-sm">{error}</div>
        )}
      </div>
    );
  }

  // ================= QUIZ RESULTS =================
  if (stage === 'results-quiz' && quizResult && quiz) {
    const pct = Math.round(quizResult.score * 100);
    const celebration =
      pct === 100
        ? '🎉 Perfect!'
        : pct >= 80
        ? '🚀 Mastery unlocked!'
        : pct >= 40
        ? '💪 Keep going'
        : '🌱 Back to the drawing board';
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card gradient>
          <div className="text-white/80 text-sm uppercase tracking-wider">Quiz Complete</div>
          <div className="font-headline text-4xl font-bold mt-2">{celebration}</div>
          <div className="mt-4 text-white/90">
            You scored <strong>{quizResult.correct}</strong> out of{' '}
            <strong>{quizResult.total}</strong> on <strong>{quiz.title}</strong>.
          </div>
          <div className="mt-4 flex items-center gap-2">
            <div className="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white" style={{ width: `${pct}%` }} />
            </div>
            <div className="font-bold">{pct}%</div>
          </div>
          {pct >= 80 && (
            <div className="mt-3 text-xs text-white/90">
              ✨ 80%+ — mastery bumped. Weak areas will heal on the dashboard.
            </div>
          )}
        </Card>

        <Card>
          <CardTitle>Review</CardTitle>
          <ul className="mt-4 space-y-3">
            {quiz.questions.map((q, i) => {
              const userAns = answers[i] || '';
              const isCorrect =
                userAns.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
              return (
                <li
                  key={i}
                  className="p-4 rounded-2xl bg-surface-container-low flex items-start gap-3"
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${
                      isCorrect ? 'bg-emerald-500' : 'bg-red-400'
                    }`}
                  >
                    {isCorrect ? '✓' : '✕'}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-on-surface text-sm">{q.questionText}</div>
                    <div className="text-xs text-on-surface-variant mt-1">
                      <strong>Correct:</strong> {q.correctAnswer}
                    </div>
                    <div className="text-xs text-on-surface-variant mt-1">{q.explanation}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <div className="flex gap-3">
          <Link href="/dashboard" className="flex-1">
            <Button className="w-full">Back to dashboard</Button>
          </Link>
          <Button variant="outline" onClick={resetHub}>
            Practice again
          </Button>
        </div>
      </div>
    );
  }

  // ================= QA RESULTS =================
  if (stage === 'results-qa' && qaSession) {
    const avg = Math.round(qaAvg ?? 0);
    const celebration =
      avg >= 85
        ? '🎯 Deep mastery'
        : avg >= 70
        ? '🚀 Solid reasoning'
        : avg >= 40
        ? '💪 On the right track'
        : '🌱 Needs reinforcement';
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Card gradient>
          <div className="text-white/80 text-sm uppercase tracking-wider">Q&amp;A Complete</div>
          <div className="font-headline text-4xl font-bold mt-2">{celebration}</div>
          <div className="mt-4 text-white/90">
            Avg interviewer score: <strong>{avg}/100</strong> across{' '}
            <strong>{qaTurns.length}</strong> turns on <strong>{qaSession.topic}</strong>.
          </div>
          <div className="mt-4 flex items-center gap-2">
            <div className="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white" style={{ width: `${avg}%` }} />
            </div>
            <div className="font-bold">{avg}%</div>
          </div>
          {avg >= 85 && (
            <div className="mt-3 text-xs text-white/90">
              ✨ 85%+ on conceptual grading — deep mastery logged.
            </div>
          )}
        </Card>

        <Card>
          <CardTitle>Interview Transcript</CardTitle>
          <ul className="mt-4 space-y-4">
            {qaTurns.map((turn, i) => (
              <li key={i} className="p-4 rounded-2xl bg-surface-container-low">
                <div className="text-[10px] uppercase tracking-wider text-primary font-bold mb-1">
                  Turn {i + 1}
                </div>
                <div className="font-medium text-on-surface text-sm mb-2">
                  {turn.question.questionText}
                </div>
                {turn.evaluation && (
                  <>
                    <div className="text-xs text-on-surface-variant whitespace-pre-wrap">
                      <strong>You:</strong> {turn.evaluation.userAnswer || <em>(empty)</em>}
                    </div>
                    <div className="mt-2 flex items-start gap-2">
                      <Badge
                        tone={
                          (turn.evaluation.aiScore ?? 0) >= 85
                            ? 'success'
                            : (turn.evaluation.aiScore ?? 0) >= 70
                            ? 'warn'
                            : 'danger'
                        }
                      >
                        {turn.evaluation.aiScore ?? 0}
                      </Badge>
                      <div className="text-xs text-on-surface-variant flex-1">
                        {turn.evaluation.aiFeedback}
                      </div>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        </Card>

        <div className="flex gap-3">
          <Link href="/dashboard" className="flex-1">
            <Button className="w-full">Back to dashboard</Button>
          </Link>
          <Button variant="outline" onClick={resetHub}>
            Practice again
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6 rounded-2xl bg-surface-container-low text-sm text-on-surface-variant">
        Warming up Gemini…
      </div>
    );
  }

  return null;
}

function StatsStrip({
  stats,
  selectedTopic,
}: {
  stats: PracticeStats;
  selectedTopic: string;
}) {
  const scopeLabel = selectedTopic.trim()
    ? `Scoped to: ${selectedTopic.trim()}`
    : 'Across all topics';

  if (stats.totalAnswered === 0) {
    return (
      <Card>
        <CardTitle>📊 Your Practice Evaluation</CardTitle>
        <CardSubtitle>{scopeLabel}</CardSubtitle>
        <div className="mt-4 p-4 rounded-2xl bg-surface-container-low text-sm text-on-surface-variant">
          {selectedTopic.trim()
            ? `No practice history for "${selectedTopic.trim()}" yet. Start a session below to populate these stats.`
            : 'No practice history yet — finish a quiz or Q&A and your evaluation will appear here.'}
        </div>
      </Card>
    );
  }

  const accuracy = Math.round((stats.totalCorrect / stats.totalAnswered) * 100);

  const diffRow = (
    label: string,
    data: { correct: number; total: number },
    tone: string
  ) => {
    const pct = data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0;
    return (
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className={`font-semibold ${tone}`}>{label}</span>
          <span className="text-on-surface-variant">
            {data.correct}/{data.total}
          </span>
        </div>
        <div className="h-1.5 bg-surface-container-high rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${
              label === 'Easy'
                ? 'bg-emerald-400'
                : label === 'Medium'
                ? 'bg-amber-400'
                : 'bg-rose-400'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div>
          <CardTitle>📊 Your Practice Evaluation</CardTitle>
          <CardSubtitle>
            {scopeLabel} · {stats.totalAnswered} question
            {stats.totalAnswered === 1 ? '' : 's'} · {stats.quizSessions} quiz ·{' '}
            {stats.qaSessions} Q&amp;A
          </CardSubtitle>
        </div>
        <div className="text-right">
          <div className="text-xs uppercase tracking-wider text-on-surface-variant">
            Accuracy
          </div>
          <div className="font-headline text-3xl font-bold text-on-surface">{accuracy}%</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
          <div className="text-[10px] uppercase tracking-wider text-emerald-700 font-bold">
            Correct
          </div>
          <div className="font-headline text-2xl font-bold text-emerald-900">
            {stats.totalCorrect}
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-red-50 border border-red-200">
          <div className="text-[10px] uppercase tracking-wider text-red-700 font-bold">
            Wrong
          </div>
          <div className="font-headline text-2xl font-bold text-red-900">
            {stats.totalWrong}
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-primary-fixed/40 border border-primary/20">
          <div className="text-[10px] uppercase tracking-wider text-primary font-bold">
            Q&amp;A Avg
          </div>
          <div className="font-headline text-2xl font-bold text-on-surface">
            {stats.qaAvgScore}
            <span className="text-sm text-on-surface-variant font-normal">/100</span>
          </div>
        </div>
      </div>

      <div className="text-xs uppercase tracking-wider text-on-surface-variant mb-2">
        By difficulty
      </div>
      <div className="flex gap-4">
        {diffRow('Easy', stats.byDifficulty.easy, 'text-emerald-700')}
        {diffRow('Medium', stats.byDifficulty.medium, 'text-amber-700')}
        {diffRow('Hard', stats.byDifficulty.hard, 'text-rose-700')}
      </div>
    </Card>
  );
}

function TopicLauncher({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="e.g. Recursion, Quadratic Equations, Photosynthesis…"
      className="w-full px-4 py-3 rounded-full bg-surface-container-lowest border border-outline-variant focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary text-on-surface"
    />
  );
}

function ExplanationModal({
  open,
  question,
  chosen,
  onContinue,
}: {
  open: boolean;
  question: BackendQuestion | null;
  chosen: string;
  onContinue: () => void;
}) {
  if (!question) return null;
  return (
    <Modal open={open} title="Not quite — let's look at this">
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200">
          <div className="text-xs text-red-700 uppercase tracking-wider">Your answer</div>
          <div className="text-sm text-red-900 mt-1">{chosen}</div>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
          <div className="text-xs text-emerald-700 uppercase tracking-wider">Correct answer</div>
          <div className="text-sm text-emerald-900 mt-1">{question.correctAnswer}</div>
        </div>
        <div className="p-4 rounded-2xl bg-surface-container-low">
          <div className="text-xs text-on-surface-variant uppercase tracking-wider">Why</div>
          <div className="text-sm text-on-surface mt-1 leading-relaxed">{question.explanation}</div>
        </div>
        {question.hint && (
          <div className="p-4 rounded-2xl bg-primary-fixed/40 border border-primary/20">
            <div className="text-xs text-primary uppercase tracking-wider">Socratic nudge</div>
            <div className="text-sm text-on-surface mt-1">
              Ask yourself: <em>{question.hint}</em>
            </div>
          </div>
        )}
        <Button className="w-full" onClick={onContinue}>
          Got it — continue →
        </Button>
      </div>
    </Modal>
  );
}
