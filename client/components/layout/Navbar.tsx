'use client';

import { useStudentStore } from '@/store/useStudentStore';
import { getCourse } from '@/lib/courseData';
import Link from 'next/link';

export default function Navbar() {
  const { name, courseKey, streakDays, mood } = useStudentStore();
  const course = getCourse(courseKey);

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
        <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container text-on-surface text-sm">
          Mood: <span className="font-medium capitalize">{mood}</span>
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
