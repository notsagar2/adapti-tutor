'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCourseDetail } from '@/hooks/useCourse';
import { SkillNode } from '@/components/courses/SkillNode';

export default function CourseSkillTreePage() {
  const params = useParams<{ courseId: string }>();
  const courseId = params?.courseId as string;
  const { data, loading, error } = useCourseDetail(courseId);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="rounded-3xl bg-white/60 border border-outline-variant p-10 text-center text-on-surface-variant">
          Loading course…
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 p-4">
          {error || 'Course not found.'}
        </div>
      </div>
    );
  }

  const { course, topics, summary } = data;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-sm text-on-surface-variant">
        <Link href="/courses" className="hover:text-primary-container transition">
          Courses
        </Link>
        <span>/</span>
        <span className="text-on-surface font-semibold">{course.title}</span>
      </div>

      {/* Header card */}
      <div className="relative rounded-[2rem] bg-gradient-to-br from-[#0f1020] to-[#1a1b2e] p-8 md:p-10 border border-white/10 overflow-hidden mb-10">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-primary/30 rounded-full blur-[120px] pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex-1">
            <div className="text-[10px] font-bold uppercase tracking-widest text-primary-fixed/80">
              {course.difficulty} · {course.estTime}
            </div>
            <h1 className="mt-2 font-headline text-4xl md:text-5xl font-extrabold text-white tracking-tighter">
              {course.title}
            </h1>
            <p className="mt-3 text-white/70 text-base md:text-lg leading-relaxed max-w-2xl">
              {course.description}
            </p>
          </div>
          <div className="shrink-0 text-center">
            <div className="font-headline text-5xl font-extrabold text-white">
              {summary.percent}%
            </div>
            <div className="text-xs text-white/60 uppercase tracking-widest font-semibold mt-1">
              {summary.completed} / {summary.total} Mastered
            </div>
            <div className="mt-3 w-40 h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-500"
                style={{ width: `${summary.percent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Topic list */}
      <div className="space-y-4">
        {topics.map((node, i) => (
          <SkillNode key={node.slug} courseId={course.courseId} node={node} index={i} />
        ))}
      </div>
    </div>
  );
}
