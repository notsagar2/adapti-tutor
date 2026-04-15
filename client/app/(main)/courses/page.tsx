'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useCourseList } from '@/hooks/useCourse';

export default function CoursesPage() {
  const { courses, loading, error } = useCourseList();

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-10">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 text-primary-container text-xs font-semibold tracking-widest uppercase border border-primary/10">
          <span className="material-symbols-outlined text-sm">school</span>
          University Pathways
        </span>
        <h1 className="mt-4 font-headline text-4xl md:text-5xl font-extrabold text-on-surface tracking-tighter leading-tight">
          Your Courses
        </h1>
        <p className="mt-3 text-on-surface-variant text-lg max-w-2xl">
          Structured, adaptive pathways that unlock as you demonstrate mastery. Every lesson is generated just for you.
        </p>
      </div>

      {loading && (
        <div className="rounded-3xl bg-white/60 border border-outline-variant p-10 text-center text-on-surface-variant">
          Loading courses…
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 p-4">
          {error}
        </div>
      )}

      {!loading && !error && courses.length === 0 && (
        <div className="rounded-3xl bg-white/60 border border-outline-variant p-10 text-center">
          <div className="text-on-surface font-headline font-bold text-xl">No courses yet</div>
          <p className="mt-2 text-on-surface-variant text-sm">
            Run <code className="px-2 py-0.5 rounded bg-surface-container-low">npx ts-node server/seed-university-course.ts</code> to seed the first one.
          </p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {courses.map((course, i) => (
          <motion.div
            key={course.courseId}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
          >
            <Link
              href={`/courses/${course.courseId}`}
              className="group block relative rounded-3xl bg-gradient-to-br from-[#0f1020] to-[#1a1b2e] p-8 border border-white/10 shadow-[0_30px_80px_-30px_rgba(11,13,20,0.5)] overflow-hidden hover:-translate-y-1 transition-transform duration-300"
            >
              <div className="absolute -top-20 -right-20 w-80 h-80 bg-primary/30 rounded-full blur-[120px] pointer-events-none" />

              <div className="relative">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-bold uppercase tracking-widest border border-emerald-500/30">
                    {course.track === 'university' ? 'B.Tech' : 'School'}
                  </span>
                  <span className="text-[10px] font-semibold text-white/50 uppercase tracking-widest">
                    {course.difficulty} · {course.estTime}
                  </span>
                </div>
                <h2 className="mt-4 font-headline text-3xl font-extrabold text-white tracking-tighter">
                  {course.title}
                </h2>
                <p className="mt-3 text-sm text-white/70 leading-relaxed max-w-md">
                  {course.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {course.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-white/80"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-white group-hover:gap-3 transition-all">
                  Enter Path
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
