'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Card, CardTitle, CardSubtitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useStudentStore, type PedagogyStyle } from '@/store/useStudentStore';
import { COURSES } from '@/lib/courseData';
import { apiClient } from '@/lib/api-client';

const STYLES: { id: PedagogyStyle | 'auto'; label: string; emoji: string }[] = [
  { id: 'auto', label: 'Auto (Adapti decides)', emoji: '✨' },
  { id: 'step_by_step', label: 'Step by step', emoji: '🪜' },
  { id: 'analogy_based', label: 'Analogy based', emoji: '🪞' },
  { id: 'visual_hint', label: 'Visual hints', emoji: '🖼️' },
];

export default function SettingsPage() {
  const router = useRouter();
  const { name, email, preferredStyle, courseKey, level, completeOnboarding, reset } = useStudentStore();
  const [saved, setSaved] = useState(false);

  const setStyle = async (s: PedagogyStyle | 'auto') => {
    // 1. Local UI cache
    completeOnboarding({
      tier: useStudentStore.getState().tier!,
      courseKey: useStudentStore.getState().courseKey!,
      level: useStudentStore.getState().level!,
      preferredStyle: s,
    });
    // 2. Persist to MongoDB so the adaptive engine honours the change
    try {
      await apiClient.patch('/profile/preferences', { preferredStyle: s });
    } catch {
      // non-fatal; local state still reflects the choice
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="font-headline text-3xl font-bold text-on-surface">Settings</h1>
        <p className="text-on-surface-variant mt-1">Manage your profile and learning preferences.</p>
      </div>

      <Card>
        <CardTitle>Profile</CardTitle>
        <CardSubtitle>Your student identity</CardSubtitle>
        <div className="mt-5 space-y-4">
          <Input label="Name" value={name || ''} readOnly />
          <Input label="Email" value={email || ''} readOnly />
        </div>
      </Card>

      <Card>
        <CardTitle>Course & Level</CardTitle>
        <CardSubtitle>What you're studying right now</CardSubtitle>
        <div className="mt-4 flex items-center gap-3">
          <div className="font-medium text-on-surface">
            {COURSES.find((c) => c.key === courseKey)?.title || 'Not set'}
          </div>
          <span className="text-xs text-on-surface-variant">· {level || 'unset'}</span>
        </div>
      </Card>

      <Card>
        <CardTitle>Preferred Teaching Style</CardTitle>
        <CardSubtitle>Adapti will respect this unless you're stuck</CardSubtitle>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {STYLES.map((s) => (
            <button
              key={s.id}
              onClick={() => setStyle(s.id)}
              className={`text-left p-4 rounded-2xl border-2 transition ${
                preferredStyle === s.id
                  ? 'border-primary bg-primary-fixed/40'
                  : 'border-outline-variant hover:border-primary/40'
              }`}
            >
              <div className="text-2xl">{s.emoji}</div>
              <div className="font-medium text-on-surface mt-1">{s.label}</div>
            </button>
          ))}
        </div>
        {saved && <div className="mt-3 text-xs text-emerald-600">Saved ✓</div>}
      </Card>

      <Card>
        <CardTitle className="text-red-600">Danger zone</CardTitle>
        <CardSubtitle>Reset all learning progress</CardSubtitle>
        <Button
          variant="danger"
          className="mt-4"
          onClick={() => {
            if (confirm('Wipe all progress and sign out?')) {
              reset();
              router.push('/');
            }
          }}
        >
          Reset everything
        </Button>
      </Card>
    </div>
  );
}
