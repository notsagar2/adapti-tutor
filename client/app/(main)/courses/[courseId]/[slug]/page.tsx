'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTopic, completeTopic } from '@/hooks/useCourse';
import { LessonModule } from '@/components/courses/LessonModule';
import type { CompleteResult } from '@/types/course';

export default function LessonPage() {
  const params = useParams<{ courseId: string; slug: string }>();
  const router = useRouter();
  const courseId = params?.courseId as string;
  const slug = params?.slug as string;

  const { data, loading, error, reload } = useTopic(courseId, slug);

  const [completing, setCompleting] = useState(false);
  const [completeResult, setCompleteResult] = useState<CompleteResult | null>(null);
  const [completeError, setCompleteError] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState<'active' | 'completed' | 'remediation' | null>(null);

  const currentStatus = liveStatus || data?.progress.status;

  const handleMarkDone = async () => {
    setCompleting(true);
    setCompleteError(null);
    try {
      const res = await completeTopic(courseId, slug);
      setCompleteResult(res);
      setLiveStatus('completed');
      setTimeout(() => reload(), 400);
    } catch (err: any) {
      setCompleteError(err.message || 'Could not mark as done.');
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="rounded-3xl bg-white/60 border border-outline-variant p-10 text-center text-on-surface-variant">
          Generating your lesson… this can take a few seconds the first time.
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 p-4">
          {error || 'Lesson not available.'}
        </div>
        <button
          onClick={() => router.back()}
          className="mt-4 text-sm text-primary-container font-semibold hover:underline"
        >
          ← Back to course
        </button>
      </div>
    );
  }

  const { topic } = data;
  const content = topic.content;
  const isCompleted = currentStatus === 'completed';

  return (
    <div className="max-w-3xl mx-auto pb-20">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-sm text-on-surface-variant">
        <Link href="/courses" className="hover:text-primary-container transition">
          Courses
        </Link>
        <span>/</span>
        <Link href={`/courses/${courseId}`} className="hover:text-primary-container transition">
          {courseId}
        </Link>
        <span>/</span>
        <span className="text-on-surface font-semibold">{topic.title}</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/5 text-primary-container text-[10px] font-bold uppercase tracking-widest border border-primary/10">
            <span className="material-symbols-outlined text-[14px]">menu_book</span>
            Lesson
          </span>
          <span className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-widest">
            {content.topicMetadata.difficulty} · {content.topicMetadata.estTime}
          </span>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 text-[10px] font-bold uppercase tracking-widest border border-emerald-500/20">
              <span className="material-symbols-outlined text-[12px]">check</span>
              Completed
            </span>
          )}
        </div>
        <h1 className="mt-4 font-headline text-4xl md:text-5xl font-extrabold text-on-surface tracking-tighter leading-tight">
          {topic.title}
        </h1>
        {content.intro && (
          <p className="mt-4 text-lg text-on-surface-variant leading-relaxed">
            {content.intro}
          </p>
        )}
      </div>

      {/* Lesson modules */}
      <div className="space-y-8">
        {content.modules.map((m, i) => (
          <LessonModule key={i} module={m} />
        ))}
      </div>

      {/* Mark as done footer */}
      <div className="mt-12">
        {completeError && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 p-3 text-sm">
            {completeError}
          </div>
        )}

        {completeResult ? (
          <div className="rounded-3xl border-2 border-emerald-400 bg-emerald-50/70 p-6 md:p-8">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-[0_10px_24px_-8px_rgba(16,185,129,0.6)]">
                <span className="material-symbols-outlined text-white text-[22px]">check</span>
              </span>
              <span className="font-headline text-xl font-bold text-on-surface">
                {topic.title} complete
              </span>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Saved to your progress. Adapti now knows you&apos;ve learned this topic — it will show up in your mastery profile and guide future chats and quizzes.
            </p>
            {completeResult.unlocked.length > 0 && (
              <div className="mt-4 text-sm text-emerald-800">
                <span className="material-symbols-outlined text-[18px] align-middle mr-1">lock_open</span>
                Unlocked next:{' '}
                <span className="font-bold">
                  {completeResult.unlocked.map((u) => u.title).join(', ')}
                </span>
              </div>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={`/courses/${courseId}`}
                className="inline-flex items-center gap-2 bg-luminous-gradient text-white px-6 py-3 rounded-full text-sm font-bold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all"
              >
                Back to Course Path
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
              <Link
                href="/quiz"
                className="inline-flex items-center gap-2 bg-white border border-outline-variant text-on-surface px-6 py-3 rounded-full text-sm font-bold hover:bg-surface-container-low transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">quiz</span>
                Practise with a Quiz
              </Link>
            </div>
          </div>
        ) : isCompleted ? (
          <div className="rounded-3xl border border-emerald-300 bg-emerald-50/60 p-5 flex items-center gap-4">
            <span className="material-symbols-outlined text-emerald-600 text-[28px]">check_circle</span>
            <div className="flex-1">
              <div className="font-headline font-bold text-on-surface">
                You&apos;ve completed this topic.
              </div>
              <div className="text-sm text-on-surface-variant mt-0.5">
                Saved to your progress. Ready for a quiz when you are.
              </div>
            </div>
            <Link
              href="/quiz"
              className="text-sm font-bold text-primary-container hover:underline whitespace-nowrap"
            >
              Take Quiz →
            </Link>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row md:items-center gap-4 rounded-3xl border-2 border-primary/20 bg-white p-6 shadow-[0_30px_70px_-30px_rgba(139,126,232,0.35)]">
            <div className="flex-1">
              <div className="font-headline text-lg font-bold text-on-surface">
                Finished reading?
              </div>
              <p className="text-sm text-on-surface-variant mt-1">
                Mark this topic as done to save it to your progress. Adapti will use this to guide your chats and quizzes.
              </p>
            </div>
            <button
              onClick={handleMarkDone}
              disabled={completing}
              className="bg-luminous-gradient text-white px-7 py-4 rounded-full text-sm font-bold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-60 disabled:hover:scale-100 inline-flex items-center gap-2 whitespace-nowrap"
            >
              {completing ? (
                <>
                  <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                  Saving…
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">done_all</span>
                  Done — Mark as Complete
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
