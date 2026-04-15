'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useStudentStore } from '@/store/useStudentStore';
import { getCourse } from '@/lib/courseData';
import { Badge } from '@/components/ui/Badge';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { ProgressOverview } from '@/components/dashboard/ProgressOverview';
import { MasteryChart } from '@/components/dashboard/MasteryChart';
import { WeakAreasCard as BackendWeakAreasCard } from '@/components/dashboard/WeakAreasCard';
import { TodaysFocusCard } from '@/components/dashboard/TodaysFocusCard';
import {
  IconFlame,
  IconBook,
  IconQuiz,
  IconCompass,
  IconPalette,
  IconClock,
  IconArrowRight,
  IconCheck,
  IconSparkle,
} from '@/components/ui/Icons';

export default function DashboardPage() {
  const {
    name,
    courseKey,
    mastery,
    sessions,
    quizzes,
    streakDays,
    lastTopicId,
    preferredStyle,
    currentStyle,
  } = useStudentStore();

  const course = getCourse(courseKey);
  if (!course) return null;

  const topics = course.topics;
  const masteryMap = Object.fromEntries(mastery.map((m) => [m.topicId, m.level]));
  const overall = topics.reduce((s, t) => s + (masteryMap[t.id] || 0), 0) / topics.length;

  const resumeTopic =
    topics.find((t) => t.id === lastTopicId) ||
    topics.find((t) => (masteryMap[t.id] || 0) < 0.5) ||
    topics[0];

  const recent = sessions.slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-1 pb-16">
      {/* ——— Greeting ——— */}
      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-fixed/70 text-primary-container text-[11px] font-medium tracking-wide">
          <IconSparkle size={14} />
          <span>Your learning studio</span>
        </div>
        <h1 className="mt-4 font-headline text-4xl md:text-5xl font-semibold tracking-tight text-on-surface">
          Welcome back{name ? `, ${name.split(' ')[0]}` : ''}.
        </h1>
        <p className="mt-2 text-on-surface-variant max-w-xl">
          A calm, focused view of where you are in {course.title} — and the one
          thing worth doing next.
        </p>
      </motion.header>

      {/* ——— Hero row: Today's Focus + Mastery Ring ——— */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6"
      >
        <div className="lg:col-span-2">
          <TodaysFocusCard />
        </div>

        <PremiumCard className="flex flex-col items-center justify-center text-center">
          <ProgressRing value={overall} size={150} label="Mastery" />
          <div className="mt-4 text-sm font-medium text-on-surface">
            {course.title}
          </div>
          <div className="mt-1 text-xs text-on-surface-variant">
            Averaged across {topics.length} topics
          </div>
        </PremiumCard>
      </motion.section>

      {/* ——— Stats strip ——— */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatTile
          icon={<IconFlame />}
          label="Streak"
          value={streakDays}
          suffix="days"
          accent="from-amber-50 to-rose-50"
          iconBg="bg-amber-100 text-amber-700"
        />
        <StatTile
          icon={<IconBook />}
          label="Sessions"
          value={sessions.length}
          suffix="total"
          accent="from-sky-50 to-indigo-50"
          iconBg="bg-sky-100 text-sky-700"
        />
        <StatTile
          icon={<IconQuiz />}
          label="Quizzes"
          value={quizzes.length}
          suffix="completed"
          accent="from-violet-50 to-fuchsia-50"
          iconBg="bg-violet-100 text-violet-700"
        />
        <StatTile
          icon={<IconCheck />}
          label="Mastery"
          value={`${Math.round(overall * 100)}%`}
          suffix="average"
          accent="from-emerald-50 to-teal-50"
          iconBg="bg-emerald-100 text-emerald-700"
        />
      </section>

      {/* ——— Live vitals from backend ——— */}
      <div className="mb-6">
        <ProgressOverview />
      </div>

      {/* ——— Mastery + Weak areas ——— */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <MasteryChart />
        <BackendWeakAreasCard />
      </section>

      {/* ——— Roadmap + Learning style ——— */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <PremiumCard className="lg:col-span-2">
          <SectionHeader
            icon={<IconCompass />}
            title="Learning Roadmap"
            subtitle={`Your path through ${course.title}`}
          />
          <ol className="mt-6 space-y-4">
            {topics.map((t, i) => {
              const level = masteryMap[t.id] || 0;
              const isCurrent = t.id === resumeTopic.id;
              const isDone = level >= 0.7;
              return (
                <li key={t.id} className="group flex items-center gap-4">
                  <div
                    className={`shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-semibold transition-all ${
                      isDone
                        ? 'bg-emerald-100 text-emerald-700'
                        : isCurrent
                          ? 'bg-luminous-gradient text-white shadow-premium'
                          : 'bg-surface-container-low text-on-surface-variant border border-outline-variant'
                    }`}
                  >
                    {isDone ? <IconCheck size={16} /> : i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium text-on-surface truncate">
                        {t.title}
                      </span>
                      <span className="text-[11px] font-medium text-on-surface-variant tabular-nums">
                        {Math.round(level * 100)}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-surface-container-high rounded-full overflow-hidden mt-2">
                      <div
                        className={`h-full transition-all ${
                          isDone ? 'bg-emerald-400' : 'bg-luminous-gradient'
                        }`}
                        style={{ width: `${Math.max(level * 100, 4)}%` }}
                      />
                    </div>
                  </div>
                  <Link
                    href={`/chat?topic=${t.id}`}
                    className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-primary-container"
                    aria-label={`Open ${t.title}`}
                  >
                    <IconArrowRight size={18} />
                  </Link>
                </li>
              );
            })}
          </ol>
        </PremiumCard>

        <PremiumCard>
          <SectionHeader
            icon={<IconPalette />}
            title="Learning Style"
            subtitle="How Adapti is teaching you"
          />
          <div className="mt-6 space-y-4">
            <div className="p-4 rounded-2xl bg-primary-fixed/60 border border-primary-fixed-dim/50">
              <div className="text-[10px] uppercase tracking-widest text-primary-container/80">
                Preference
              </div>
              <div className="mt-1 font-headline text-lg font-semibold text-on-surface capitalize">
                {preferredStyle === 'auto' ? 'Auto' : preferredStyle.replace('_', ' ')}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/60">
              <div className="text-[10px] uppercase tracking-widest text-on-surface-variant">
                Active now
              </div>
              <div className="mt-1 font-headline text-lg font-semibold text-on-surface capitalize">
                {currentStyle.replace('_', ' ')}
              </div>
            </div>
            <Link
              href="/settings"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-container hover:gap-2.5 transition-all"
            >
              Change style <IconArrowRight size={14} />
            </Link>
          </div>
        </PremiumCard>
      </section>

      {/* ——— Recent sessions ——— */}
      <PremiumCard>
        <SectionHeader
          icon={<IconClock />}
          title="Recent Sessions"
          subtitle="Your last conversations with Adapti"
        />
        {recent.length === 0 ? (
          <div className="mt-6 p-8 rounded-2xl bg-surface-container-low border border-dashed border-outline-variant text-center text-sm text-on-surface-variant">
            You haven&apos;t had any sessions yet. Tap{' '}
            <span className="font-medium text-on-surface">Resume learning</span>{' '}
            above to begin.
          </div>
        ) : (
          <ul className="mt-5 space-y-2">
            {recent.map((s) => {
              const topic = topics.find((t) => t.id === s.topicId);
              return (
                <li
                  key={s.id}
                  className="group flex items-center justify-between gap-4 p-4 rounded-2xl hover:bg-surface-container-low transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="shrink-0 w-10 h-10 rounded-2xl bg-primary-fixed/70 text-primary-container flex items-center justify-center">
                      <IconBook size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-on-surface truncate">
                        {topic?.title || s.topicId}
                      </div>
                      <div className="text-xs text-on-surface-variant">
                        {new Date(s.startedAt).toLocaleString()} ·{' '}
                        {s.messages.length} messages
                      </div>
                    </div>
                  </div>
                  {s.endedAt ? (
                    <Badge tone="success">Completed</Badge>
                  ) : (
                    <Link
                      href={`/chat?topic=${s.topicId}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-container group-hover:gap-2.5 transition-all"
                    >
                      Resume <IconArrowRight size={14} />
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </PremiumCard>
    </div>
  );
}

/* ——— Local primitives ——— */

function PremiumCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[2rem] bg-surface-bright border border-outline-variant/60 shadow-premium p-7 ${className}`}
    >
      {children}
    </div>
  );
}

function SectionHeader({
  icon,
  title,
  subtitle,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="shrink-0 w-10 h-10 rounded-2xl bg-primary-fixed/70 text-primary-container flex items-center justify-center">
        {icon}
      </div>
      <div>
        <h3 className="font-headline text-lg font-semibold text-on-surface leading-tight">
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs text-on-surface-variant mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  );
}

function StatTile({
  icon,
  label,
  value,
  suffix,
  accent,
  iconBg,
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  suffix?: string;
  accent: string;
  iconBg: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[1.75rem] p-5 bg-gradient-to-br ${accent} border border-outline-variant/50`}
    >
      <div
        className={`w-9 h-9 rounded-xl ${iconBg} flex items-center justify-center`}
      >
        {icon}
      </div>
      <div className="mt-5 text-[11px] uppercase tracking-widest text-on-surface-variant font-medium">
        {label}
      </div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="font-headline text-3xl font-semibold text-on-surface tabular-nums">
          {value}
        </span>
        {suffix && (
          <span className="text-xs text-on-surface-variant">{suffix}</span>
        )}
      </div>
    </div>
  );
}
