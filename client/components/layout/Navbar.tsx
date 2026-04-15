'use client';

import { useStudentStore } from '@/store/useStudentStore';
import { getCourse } from '@/lib/courseData';
import Link from 'next/link';

export default function Navbar() {
  const { name, courseKey, streakDays, mastery } = useStudentStore();
  const course = getCourse(courseKey);

  // Overall mastery across the current course — drives the level bar.
  const overall = (() => {
    if (!course || course.topics.length === 0) return 0;
    const map = Object.fromEntries(mastery.map((m) => [m.topicId, m.level]));
    const sum = course.topics.reduce((s, t) => s + (map[t.id] || 0), 0);
    return sum / course.topics.length;
  })();

  const level =
    overall >= 0.75 ? 'Advanced' : overall >= 0.4 ? 'Intermediate' : 'Beginner';
  const pct = Math.round(overall * 100);

  return (
    <header className="flex items-center justify-between px-6 md:px-8 py-4 border-b border-outline-variant/40 bg-surface-container-lowest">
      <div>
        <div className="text-xs uppercase tracking-wider text-on-surface-variant">
          {course ? course.title : 'Welcome'}
        </div>
        <div className="font-headline text-xl font-semibold text-on-surface">
          Hello, {name || 'Student'} 👋
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 text-amber-800 text-sm font-medium">
          🔥 <span>{streakDays || 0} day streak</span>
        </div>

        {/* Level progress — replaces the old Mood chip */}
        <div className="hidden md:flex items-center gap-3 pl-4 pr-5 py-2 rounded-full bg-surface-container border border-outline-variant/60">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
            {level}
          </span>
          <div className="relative w-28 h-1.5 rounded-full bg-surface-container-high overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-luminous-gradient transition-all duration-500"
              style={{ width: `${Math.max(pct, 4)}%` }}
            />
          </div>
          <span className="text-[11px] font-semibold text-on-surface tabular-nums">
            {pct}%
          </span>
        </div>

        <Link
          href="/chat"
          className="px-4 py-2 rounded-full bg-luminous-gradient text-white text-sm font-medium shadow-md hover:shadow-lg transition"
        >
          Continue →
        </Link>
      </div>
    </header>
  );
}
