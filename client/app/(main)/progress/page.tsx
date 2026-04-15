'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { apiClient } from '@/lib/api-client';
import { useCourseList } from '@/hooks/useCourse';
import type { CourseDetail, CourseSummary } from '@/types/course';
import { Badge } from '@/components/ui/Badge';
import { ProgressRing } from '@/components/ui/ProgressRing';
import {
  IconTrendingUp,
  IconArrowRight,
  IconCheck,
  IconAlert,
  IconPlay,
  IconLock,
  IconLayers,
  IconSparkle,
  IconClock,
} from '@/components/ui/Icons';

type CourseWithDetail = {
  course: CourseSummary;
  detail: CourseDetail | null;
  error?: string;
};

export default function ProgressPage() {
  const { courses, loading: coursesLoading, error: coursesError } = useCourseList();
  const [rows, setRows] = useState<CourseWithDetail[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!courses.length) return;
    let active = true;
    setLoading(true);
    Promise.all(
      courses.map((course) =>
        apiClient
          .get<CourseDetail>(`/api/courses/${course.courseId}`)
          .then((detail) => ({ course, detail }))
          .catch((err: any) => ({ course, detail: null, error: err.message }))
      )
    )
      .then((results) => {
        if (active) setRows(results);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [courses]);

  const rowsWithData = rows.filter((r) => r.detail);
  const overall =
    rowsWithData.length === 0
      ? 0
      : rowsWithData.reduce((s, r) => s + (r.detail!.summary.percent || 0), 0) /
        rowsWithData.length /
        100;

  const totalTopics = rowsWithData.reduce(
    (s, r) => s + (r.detail!.summary.total || 0),
    0
  );
  const totalCompleted = rowsWithData.reduce(
    (s, r) => s + (r.detail!.summary.completed || 0),
    0
  );
  const activeCourses = rowsWithData.length;

  const completedTopics = rows.flatMap((r) =>
    (r.detail?.topics || [])
      .filter((t) => t.state === 'completed')
      .map((t) => ({
        courseId: r.course.courseId,
        courseTitle: r.course.title,
        title: t.title,
        completedAt: t.completedAt,
        score: t.masteryScore,
      }))
  );

  const isLoading = coursesLoading || loading;

  return (
    <div className="max-w-7xl mx-auto px-1 pb-16">
      {/* ——— Header ——— */}
      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-fixed/70 text-primary-container text-[11px] font-medium tracking-wide">
          <IconTrendingUp size={14} />
          <span>Learning Progress</span>
        </div>
        <h1 className="mt-4 font-headline text-4xl md:text-5xl font-semibold tracking-tight text-on-surface">
          Your Mastery Map
        </h1>
        <p className="mt-2 text-on-surface-variant max-w-xl">
          Everything you&apos;ve learned across your courses — updated in real
          time as you practice.
        </p>
      </motion.header>

      {/* ——— Hero: Overall ring + Stats ——— */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10"
      >
        <PremiumCard className="lg:col-span-2 relative overflow-hidden">
          <div className="absolute -right-24 -top-24 w-[280px] h-[280px] rounded-full bg-primary-fixed/40 blur-3xl pointer-events-none" />
          <div className="relative">
            <div className="text-[10px] uppercase tracking-widest text-on-surface-variant font-semibold">
              Overall mastery
            </div>
            <div className="mt-2 flex items-baseline gap-3">
              <div className="font-headline text-6xl font-semibold text-on-surface tabular-nums">
                {Math.round(overall * 100)}
                <span className="text-3xl text-on-surface-variant">%</span>
              </div>
              <Badge tone="primary">
                {totalCompleted}/{totalTopics} topics
              </Badge>
            </div>
            <p className="mt-3 text-sm text-on-surface-variant max-w-md">
              Averaged across {activeCourses} active{' '}
              {activeCourses === 1 ? 'course' : 'courses'}. Keep the streak
              going to lift every ring.
            </p>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <MiniStat
                icon={<IconLayers />}
                label="Courses"
                value={activeCourses}
                iconBg="bg-violet-100 text-violet-700"
              />
              <MiniStat
                icon={<IconCheck />}
                label="Completed"
                value={totalCompleted}
                iconBg="bg-emerald-100 text-emerald-700"
              />
              <MiniStat
                icon={<IconSparkle />}
                label="In progress"
                value={Math.max(totalTopics - totalCompleted, 0)}
                iconBg="bg-sky-100 text-sky-700"
              />
            </div>
          </div>
        </PremiumCard>

        <PremiumCard className="flex flex-col items-center justify-center text-center">
          <ProgressRing value={overall} size={160} label="Overall" />
          <div className="mt-4 text-sm font-medium text-on-surface">
            Mastery score
          </div>
          <div className="mt-1 text-xs text-on-surface-variant">
            Live across all courses
          </div>
        </PremiumCard>
      </motion.section>

      {/* ——— Errors & loading ——— */}
      {coursesError && (
        <div className="mb-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 p-4 text-sm">
          {coursesError}
        </div>
      )}

      {isLoading && (
        <PremiumCard className="text-center text-on-surface-variant">
          Loading your progress…
        </PremiumCard>
      )}

      {/* ——— Empty ——— */}
      {!isLoading && rows.length === 0 && !coursesError && (
        <PremiumCard className="text-center">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-primary-fixed/70 text-primary-container flex items-center justify-center">
            <IconLayers />
          </div>
          <h3 className="mt-4 font-headline text-xl font-semibold text-on-surface">
            No progress yet
          </h3>
          <p className="mt-1 text-sm text-on-surface-variant">
            Start a course to begin tracking your mastery here.
          </p>
          <Link
            href="/courses"
            className="mt-5 inline-flex items-center gap-2 bg-luminous-gradient text-white px-6 py-3 rounded-full text-sm font-semibold shadow-premium-lg hover:scale-[1.02] active:scale-95 transition-all"
          >
            Browse Courses <IconArrowRight size={16} />
          </Link>
        </PremiumCard>
      )}

      {/* ——— Course cards ——— */}
      {!isLoading && rows.length > 0 && (
        <section className="space-y-6 mb-6">
          {rows.map((row) => (
            <CourseProgressCard key={row.course.courseId} row={row} />
          ))}
        </section>
      )}

      {/* ——— Recent completions ——— */}
      {!isLoading && completedTopics.length > 0 && (
        <PremiumCard>
          <SectionHeader
            icon={<IconClock />}
            title="Recent Completions"
            subtitle="Topics you've marked as done"
          />
          <ul className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
            {completedTopics
              .sort((a, b) => {
                const ta = a.completedAt ? new Date(a.completedAt).getTime() : 0;
                const tb = b.completedAt ? new Date(b.completedAt).getTime() : 0;
                return tb - ta;
              })
              .slice(0, 8)
              .map((t, i) => (
                <li
                  key={`${t.courseId}-${t.title}-${i}`}
                  className="flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/60"
                >
                  <span className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <IconCheck size={18} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-on-surface truncate">
                      {t.title}
                    </div>
                    <div className="text-xs text-on-surface-variant truncate">
                      {t.courseTitle}
                      {t.completedAt && (
                        <> · {new Date(t.completedAt).toLocaleDateString()}</>
                      )}
                    </div>
                  </div>
                  <Badge tone="success">100%</Badge>
                </li>
              ))}
          </ul>
        </PremiumCard>
      )}
    </div>
  );
}

/* ——— Course card ——— */

function CourseProgressCard({ row }: { row: CourseWithDetail }) {
  const { course, detail, error } = row;

  if (error) {
    return (
      <PremiumCard>
        <div className="font-headline text-lg font-semibold text-on-surface">
          {course.title}
        </div>
        <div className="mt-1 text-sm text-rose-600">
          Couldn&apos;t load progress: {error}
        </div>
      </PremiumCard>
    );
  }

  if (!detail) {
    return (
      <PremiumCard>
        <div className="font-headline text-lg font-semibold text-on-surface">
          {course.title}
        </div>
        <div className="mt-1 text-sm text-on-surface-variant">Loading…</div>
      </PremiumCard>
    );
  }

  const { topics, summary } = detail;

  return (
    <PremiumCard>
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-start gap-4 min-w-0 flex-1">
          <div className="shrink-0 w-12 h-12 rounded-2xl bg-luminous-gradient text-white flex items-center justify-center shadow-premium">
            <IconLayers />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-primary-container">
              {course.difficulty} · {course.estTime}
            </div>
            <div className="font-headline text-xl font-semibold text-on-surface mt-1 truncate">
              {course.title}
            </div>
            <div className="text-xs text-on-surface-variant mt-1">
              {summary.completed} of {summary.total} topics completed
            </div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="font-headline text-4xl font-semibold text-on-surface tabular-nums">
            {summary.percent}
            <span className="text-2xl text-on-surface-variant">%</span>
          </div>
          <Link
            href={`/courses/${course.courseId}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary-container hover:gap-1.5 transition-all"
          >
            Open course <IconArrowRight size={12} />
          </Link>
        </div>
      </div>

      {/* Overall bar */}
      <div className="mt-6 h-2 rounded-full bg-surface-container-high overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-500"
          style={{ width: `${summary.percent}%` }}
        />
      </div>

      {/* Per-topic rows */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
        {topics.map((t) => {
          const pct =
            t.state === 'completed'
              ? Math.round(t.masteryScore ?? 100)
              : t.state === 'remediation'
              ? 40
              : 0;

          const config = {
            completed: {
              icon: <IconCheck size={16} />,
              tone: 'success' as const,
              bar: 'bg-emerald-500',
              chip: 'bg-emerald-100 text-emerald-700',
              wrap: 'bg-surface-bright border-emerald-200/70',
            },
            remediation: {
              icon: <IconAlert size={16} />,
              tone: 'warn' as const,
              bar: 'bg-amber-500',
              chip: 'bg-amber-100 text-amber-700',
              wrap: 'bg-surface-bright border-amber-200/70',
            },
            active: {
              icon: <IconPlay size={16} />,
              tone: 'info' as const,
              bar: 'bg-luminous-gradient',
              chip: 'bg-primary-fixed text-primary-container',
              wrap: 'bg-surface-bright border-primary-fixed-dim/60',
            },
            locked: {
              icon: <IconLock size={16} />,
              tone: 'default' as const,
              bar: 'bg-slate-300',
              chip: 'bg-surface-container-high text-on-surface-variant',
              wrap: 'bg-surface-container-low border-outline-variant/60 opacity-75',
            },
          }[t.state];

          return (
            <div
              key={t.slug}
              className={`p-4 rounded-2xl border flex items-start gap-3 ${config.wrap}`}
            >
              <span
                className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${config.chip}`}
              >
                {config.icon}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-medium text-on-surface truncate">
                    {t.title}
                  </div>
                  <Badge tone={config.tone}>{pct}%</Badge>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-surface-container-high overflow-hidden">
                  <div
                    className={`h-full ${config.bar} transition-all duration-500`}
                    style={{ width: `${Math.max(pct, t.state === 'active' ? 4 : 0)}%` }}
                  />
                </div>
                {t.state === 'locked' && t.prerequisites.length > 0 && (
                  <div className="text-[10px] text-on-surface-variant mt-2">
                    Unlocks after: {t.prerequisites.join(', ')}
                  </div>
                )}
                {t.state === 'completed' && t.completedAt && (
                  <div className="text-[10px] text-emerald-700 mt-2">
                    Completed {new Date(t.completedAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </PremiumCard>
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

function MiniStat({
  icon,
  label,
  value,
  iconBg,
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  iconBg: string;
}) {
  return (
    <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/50">
      <div
        className={`w-8 h-8 rounded-lg ${iconBg} flex items-center justify-center`}
      >
        {icon}
      </div>
      <div className="mt-3 text-[10px] uppercase tracking-widest text-on-surface-variant font-medium">
        {label}
      </div>
      <div className="mt-0.5 font-headline text-xl font-semibold text-on-surface tabular-nums">
        {value}
      </div>
    </div>
  );
}
