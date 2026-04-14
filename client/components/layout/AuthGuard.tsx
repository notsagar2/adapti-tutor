'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useStudentStore } from '@/store/useStudentStore';

export default function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isAuthed, onboarded } = useStudentStore();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthed) router.replace('/login');
    else if (!onboarded) router.replace('/onboarding');
  }, [hydrated, isAuthed, onboarded, router]);

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="text-on-surface-variant text-sm">Loading your sanctuary…</div>
      </div>
    );
  }
  if (!isAuthed || !onboarded) return null;
  return <>{children}</>;
}
