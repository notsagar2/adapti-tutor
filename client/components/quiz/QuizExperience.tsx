'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardTitle, CardSubtitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { useStudentStore, type QuizQuestion, type QuizResult } from '@/store/useStudentStore';
import { getCourse, type Topic } from '@/lib/courseData';
import { generateQuiz } from '@/lib/mockQuiz';

type Stage = 'list' | 'taking' | 'results';

export default function QuizExperience() {
  const router = useRouter();
  const params = useSearchParams();
  const initialTopic = params.get('topic');

  const { courseKey, weakAreas, mastery, quizzes, saveQuizResult } = useStudentStore();
  const course = getCourse(courseKey);

  const [stage, setStage] = useState<Stage>(initialTopic ? 'taking' : 'list');
  const [topic, setTopic] = useState<Topic | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [explainFor, setExplainFor] = useState<number | null>(null);

  useEffect(() => {
    if (!course) return;
    if (initialTopic && stage === 'taking' && !topic) {
      const t = course.topics.find((x) => x.id === initialTopic);
      if (t) startQuiz(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course, initialTopic]);

  if (!course) return null;

  const startQuiz = (t: Topic) => {
    const qs = generateQuiz(t, 3);
    setTopic(t);
    setQuestions(qs);
    setAnswers(new Array(qs.length).fill(-1));
    setIdx(0);
    setResult(null);
    setStage('taking');
  };

  const submitAnswer = (choice: number) => {
    const next = [...answers];
    next[idx] = choice;
    setAnswers(next);
    const q = questions[idx];
    if (choice !== q.correctIndex) {
      setExplainFor(idx);
      return;
    }
    advance(next);
  };

  const advance = (current: number[]) => {
    if (idx < questions.length - 1) {
      setIdx(idx + 1);
    } else {
      finish(current);
    }
  };

  const finish = (finalAnswers: number[]) => {
    if (!topic) return;
    const correct = finalAnswers.filter((a, i) => a === questions[i].correctIndex).length;
    const res: QuizResult = {
      id: 'q_' + Math.random().toString(36).slice(2),
      topicId: topic.id,
      score: correct,
      total: questions.length,
      completedAt: Date.now(),
      questionResults: questions.map((q, i) => ({
        qid: q.id,
        userIndex: finalAnswers[i],
        correct: finalAnswers[i] === q.correctIndex,
      })),
    };
    saveQuizResult(res);
    setResult(res);
    setStage('results');
  };

  // ===== LIST stage =====
  if (stage === 'list') {
    const recommended = weakAreas
      .map((w) => course.topics.find((t) => t.id === w.topicId))
      .filter((t): t is Topic => !!t);
    const allTopics = course.topics;

    return (
      <div className="space-y-8 max-w-5xl mx-auto">
        <div>
          <h1 className="font-headline text-3xl font-bold text-on-surface">Quizzes</h1>
          <p className="text-on-surface-variant mt-1">
            Tailored questions based on your weak areas and progress.
          </p>
        </div>

        {recommended.length > 0 && (
          <Card>
            <CardTitle>🎯 Recommended for You</CardTitle>
            <CardSubtitle>Generated from your weak areas</CardSubtitle>
            <div className="mt-5 grid md:grid-cols-2 gap-4">
              {recommended.map((t) => (
                <div
                  key={t.id}
                  className="p-5 rounded-2xl bg-surface-container-low flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium text-on-surface">{t.title}</div>
                    <div className="text-xs text-on-surface-variant">{t.blurb}</div>
                  </div>
                  <Button size="sm" onClick={() => startQuiz(t)}>
                    Start →
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Card>
          <CardTitle>📚 All Topics</CardTitle>
          <CardSubtitle>Pick any topic to test your understanding</CardSubtitle>
          <div className="mt-5 grid md:grid-cols-2 gap-3">
            {allTopics.map((t) => {
              const m = mastery.find((x) => x.topicId === t.id)?.level ?? 0;
              return (
                <div
                  key={t.id}
                  className="p-4 rounded-2xl border border-outline-variant/60 flex items-center justify-between bg-surface-container-lowest"
                >
                  <div>
                    <div className="font-medium text-on-surface">{t.title}</div>
                    <div className="text-xs text-on-surface-variant">
                      Mastery: {Math.round(m * 100)}%
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => startQuiz(t)}>
                    Quiz
                  </Button>
                </div>
              );
            })}
          </div>
        </Card>

        {quizzes.length > 0 && (
          <Card>
            <CardTitle>🏁 Recent Results</CardTitle>
            <CardSubtitle>Your latest quiz attempts</CardSubtitle>
            <ul className="mt-4 divide-y divide-outline-variant/40">
              {quizzes.slice(0, 5).map((q) => {
                const t = course.topics.find((x) => x.id === q.topicId);
                const pct = Math.round((q.score / q.total) * 100);
                return (
                  <li key={q.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-on-surface">{t?.title || q.topicId}</div>
                      <div className="text-xs text-on-surface-variant">
                        {new Date(q.completedAt).toLocaleString()}
                      </div>
                    </div>
                    <Badge tone={pct >= 70 ? 'success' : pct >= 40 ? 'warn' : 'danger'}>
                      {q.score}/{q.total} · {pct}%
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

  // ===== TAKING stage =====
  if (stage === 'taking' && topic && questions.length > 0) {
    const q = questions[idx];
    return (
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-wider text-on-surface-variant">
              {topic.title}
            </div>
            <div className="font-headline text-2xl font-bold text-on-surface">
              Question {idx + 1} of {questions.length}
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
            animate={{ width: `${((idx + 1) / questions.length) * 100}%` }}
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
                {q.prompt}
              </div>
              <div className="flex flex-col gap-3">
                {q.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => submitAnswer(i)}
                    className="text-left p-4 rounded-2xl border-2 border-outline-variant hover:border-primary hover:bg-primary-fixed/50 transition-all"
                  >
                    <span className="inline-block w-7 h-7 rounded-full bg-surface-container-high text-center text-sm font-bold mr-3">
                      {String.fromCharCode(65 + i)}
                    </span>
                    {opt}
                  </button>
                ))}
              </div>
              <div className="mt-5 text-xs text-on-surface-variant">
                💡 Hint: {q.hint}
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>

        <ExplanationModal
          open={explainFor !== null}
          question={explainFor !== null ? questions[explainFor] : null}
          chosen={explainFor !== null ? answers[explainFor] : -1}
          onContinue={() => {
            setExplainFor(null);
            advance(answers);
          }}
        />
      </div>
    );
  }

  // ===== RESULTS stage =====
  if (stage === 'results' && result && topic) {
    const pct = Math.round((result.score / result.total) * 100);
    const celebration = pct === 100 ? '🎉 Perfect!' : pct >= 70 ? '🚀 Great job!' : pct >= 40 ? '💪 Keep going' : '🌱 Back to the drawing board';
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card gradient>
          <div className="text-white/80 text-sm uppercase tracking-wider">Quiz Complete</div>
          <div className="font-headline text-4xl font-bold mt-2">{celebration}</div>
          <div className="mt-4 text-white/90">
            You scored <strong>{result.score}</strong> out of <strong>{result.total}</strong> on{' '}
            <strong>{topic.title}</strong>.
          </div>
          <div className="mt-4 flex items-center gap-2">
            <div className="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white" style={{ width: `${pct}%` }} />
            </div>
            <div className="font-bold">{pct}%</div>
          </div>
        </Card>

        <Card>
          <CardTitle>Review</CardTitle>
          <ul className="mt-4 space-y-3">
            {questions.map((q, i) => {
              const r = result.questionResults[i];
              return (
                <li
                  key={q.id}
                  className="p-4 rounded-2xl bg-surface-container-low flex items-start gap-3"
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${
                      r.correct ? 'bg-emerald-500' : 'bg-red-400'
                    }`}
                  >
                    {r.correct ? '✓' : '✕'}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-on-surface text-sm">{q.prompt}</div>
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
          <Button variant="outline" onClick={() => startQuiz(topic)}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return null;
}

function ExplanationModal({
  open,
  question,
  chosen,
  onContinue,
}: {
  open: boolean;
  question: QuizQuestion | null;
  chosen: number;
  onContinue: () => void;
}) {
  if (!question) return null;
  return (
    <Modal open={open} title="Not quite — let's look at this">
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200">
          <div className="text-xs text-red-700 uppercase tracking-wider">Your answer</div>
          <div className="text-sm text-red-900 mt-1">{question.options[chosen]}</div>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
          <div className="text-xs text-emerald-700 uppercase tracking-wider">Correct answer</div>
          <div className="text-sm text-emerald-900 mt-1">{question.options[question.correctIndex]}</div>
        </div>
        <div className="p-4 rounded-2xl bg-surface-container-low">
          <div className="text-xs text-on-surface-variant uppercase tracking-wider">Why</div>
          <div className="text-sm text-on-surface mt-1 leading-relaxed">{question.explanation}</div>
        </div>
        <div className="p-4 rounded-2xl bg-primary-fixed/40 border border-primary/20">
          <div className="text-xs text-primary uppercase tracking-wider">Socratic nudge</div>
          <div className="text-sm text-on-surface mt-1">
            Ask yourself: <em>{question.hint}</em>
          </div>
        </div>
        <Button className="w-full" onClick={onContinue}>
          Got it — continue →
        </Button>
      </div>
    </Modal>
  );
}
