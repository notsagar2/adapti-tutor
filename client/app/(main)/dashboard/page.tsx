'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useStudentStore } from '@/store/useStudentStore';
import { getCourse } from '@/lib/courseData';
import { Card, CardTitle, CardSubtitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressRing } from '@/components/ui/ProgressRing';

export default function DashboardPage() {
  const {
    name,
    courseKey,
    mastery,
    weakAreas,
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
    <div className="space-y-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row gap-6"
      >
        <Card gradient className="flex-1 flex items-center justify-between">
          <div>
            <div className="text-white/80 text-sm uppercase tracking-wider">Resume Learning</div>
            <div className="font-headline text-3xl font-bold mt-2">{resumeTopic.title}</div>
            <div className="text-white/80 mt-1 max-w-md">{resumeTopic.blurb}</div>
            <Link href={`/chat?topic=${resumeTopic.id}`}>
              <button className="mt-5 px-6 py-3 rounded-full bg-white text-primary font-bold shadow-lg hover:scale-105 transition">
                Continue with {resumeTopic.title} →
              </button>
            </Link>
          </div>
          <div className="hidden md:block text-7xl">{course.emoji}</div>
        </Card>

        <Card className="flex flex-col items-center justify-center min-w-[240px]">
          <ProgressRing value={overall} size={140} label="Mastery" />
          <div className="text-xs text-on-surface-variant mt-3">{course.title}</div>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardTitle>🔥 Streak</CardTitle>
          <CardSubtitle>Daily learning momentum</CardSubtitle>
          <div className="mt-4 flex items-end gap-2">
            <div className="font-headline text-5xl font-bold text-on-surface">{streakDays}</div>
            <div className="text-on-surface-variant mb-2">days</div>
          </div>
        </Card>

        <Card>
          <CardTitle>📚 Sessions</CardTitle>
          <CardSubtitle>Conversations with Adapti</CardSubtitle>
          <div className="mt-4 font-headline text-5xl font-bold text-on-surface">{sessions.length}</div>
        </Card>

        <Card>
          <CardTitle>📝 Quizzes</CardTitle>
          <CardSubtitle>Mastery checks completed</CardSubtitle>
          <div className="mt-4 font-headline text-5xl font-bold text-on-surface">{quizzes.length}</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardTitle>🧭 Learning Roadmap</CardTitle>
          <CardSubtitle>Your path through {course.title}</CardSubtitle>
          <ol className="mt-5 space-y-3">
            {topics.map((t, i) => {
              const level = masteryMap[t.id] || 0;
              const isCurrent = t.id === resumeTopic.id;
              return (
                <li key={t.id} className="flex items-center gap-4">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${
                      level >= 0.7
                        ? 'bg-emerald-500 text-white'
                        : isCurrent
                        ? 'bg-luminous-gradient text-white animate-pulse'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}
                  >
                    {level >= 0.7 ? '✓' : i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-on-surface">{t.title}</div>
                    <div className="h-1.5 bg-surface-container-high rounded-full overflow-hidden mt-1">
                      <div
                        className="h-full bg-luminous-gradient transition-all"
                        style={{ width: `${level * 100}%` }}
                      />
                    </div>
                  </div>
                  <Link
                    href={`/chat?topic=${t.id}`}
                    className="text-xs text-primary font-medium hover:underline"
                  >
                    Open →
                  </Link>
                </li>
              );
            })}
          </ol>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardTitle>⚠️ Weak Areas</CardTitle>
            <CardSubtitle>Where Adapti is keeping an extra eye</CardSubtitle>
            {weakAreas.length === 0 ? (
              <div className="mt-5 text-sm text-on-surface-variant">
                No weak areas yet — keep chatting and Adapti will identify them as you learn.
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {weakAreas.slice(0, 4).map((w) => {
                  const topic = topics.find((t) => t.id === w.topicId);
                  if (!topic) return null;
                  return (
                    <li
                      key={w.topicId}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-surface-container-low"
                    >
                      <div>
                        <div className="font-medium text-on-surface">{topic.title}</div>
                        <div className="text-xs text-on-surface-variant">
                          {w.patterns.slice(0, 2).join(', ') || 'Needs reinforcement'}
                        </div>
                      </div>
                      <Badge
                        tone={w.severity === 'severe' ? 'danger' : w.severity === 'moderate' ? 'warn' : 'info'}
                      >
                        {w.severity}
                      </Badge>
                    </li>
                  );
                })}
              </ul>
            )}
            <Link href="/quiz" className="block mt-5">
              <Button variant="secondary" size="sm">
                Practice weak areas →
              </Button>
            </Link>
          </Card>

          <Card>
            <CardTitle>🎨 Learning Style</CardTitle>
            <CardSubtitle>How Adapti is currently teaching you</CardSubtitle>
            <div className="mt-4 flex items-center gap-3">
              <Badge tone="primary">{preferredStyle === 'auto' ? 'Auto' : preferredStyle.replace('_', ' ')}</Badge>
              <span className="text-xs text-on-surface-variant">
                Right now: <span className="font-medium">{currentStyle.replace('_', ' ')}</span>
              </span>
            </div>
            <Link href="/settings" className="block mt-4 text-xs text-primary hover:underline">
              Change learning style →
            </Link>
          </Card>
        </div>
      </div>

      <Card>
        <CardTitle>🕐 Recent Sessions</CardTitle>
        <CardSubtitle>Your last conversations with Adapti</CardSubtitle>
        {recent.length === 0 ? (
          <div className="mt-5 text-sm text-on-surface-variant">
            You haven't had any sessions yet. Tap "Resume Learning" above to begin.
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-outline-variant/40">
            {recent.map((s) => {
              const topic = topics.find((t) => t.id === s.topicId);
              return (
                <li key={s.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-on-surface">{topic?.title || s.topicId}</div>
                    <div className="text-xs text-on-surface-variant">
                      {new Date(s.startedAt).toLocaleString()} · {s.messages.length} messages
                    </div>
                  </div>
                  {s.endedAt ? (
                    <Badge tone="success">Completed</Badge>
                  ) : (
                    <Link href={`/chat?topic=${s.topicId}`} className="text-xs text-primary hover:underline">
                      Resume →
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
