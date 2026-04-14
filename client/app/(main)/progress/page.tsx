'use client';

import { useStudentStore } from '@/store/useStudentStore';
import { getCourse } from '@/lib/courseData';
import { Card, CardTitle, CardSubtitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ProgressRing } from '@/components/ui/ProgressRing';

export default function ProgressPage() {
  const { courseKey, mastery, weakAreas, sessions, quizzes } = useStudentStore();
  const course = getCourse(courseKey);
  if (!course) return null;

  const masteryMap = Object.fromEntries(mastery.map((m) => [m.topicId, m.level]));
  const overall = course.topics.reduce((s, t) => s + (masteryMap[t.id] || 0), 0) / course.topics.length;

  const allPatterns = weakAreas.flatMap((w) =>
    w.patterns.map((p) => ({ topic: w.topicId, pattern: p, severity: w.severity }))
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold text-on-surface">Learning Progress</h1>
          <p className="text-on-surface-variant mt-1">
            Your complete mastery map across {course.title}.
          </p>
        </div>
        <ProgressRing value={overall} size={110} label="Overall" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardTitle>🌳 Skill Tree</CardTitle>
          <CardSubtitle>Topic dependencies & unlocks</CardSubtitle>
          <div className="mt-5 space-y-4">
            {course.topics.map((t) => {
              const level = masteryMap[t.id] || 0;
              const unlocked =
                t.prerequisites.length === 0 ||
                t.prerequisites.every((p) => (masteryMap[p] || 0) >= 0.5);
              return (
                <div
                  key={t.id}
                  className={`p-4 rounded-2xl border ${
                    level >= 0.7
                      ? 'bg-emerald-50 border-emerald-200'
                      : unlocked
                      ? 'bg-surface-container-low border-outline-variant/60'
                      : 'bg-surface-container-low border-outline-variant/30 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">
                        {level >= 0.7 ? '✅' : unlocked ? '🔓' : '🔒'}
                      </span>
                      <div className="font-medium text-on-surface">{t.title}</div>
                    </div>
                    <Badge tone={level >= 0.7 ? 'success' : level >= 0.3 ? 'warn' : 'default'}>
                      {Math.round(level * 100)}%
                    </Badge>
                  </div>
                  {t.prerequisites.length > 0 && (
                    <div className="text-xs text-on-surface-variant mt-2">
                      Requires: {t.prerequisites.join(', ')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardTitle>📅 Topic Timeline</CardTitle>
            <CardSubtitle>Recent learning events</CardSubtitle>
            {sessions.length === 0 && quizzes.length === 0 ? (
              <div className="mt-5 text-sm text-on-surface-variant">
                No activity yet. Start a chat session to begin your journey.
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {[...sessions, ...quizzes]
                  .sort((a: any, b: any) => (b.startedAt || b.completedAt) - (a.startedAt || a.completedAt))
                  .slice(0, 6)
                  .map((evt: any) => {
                    const isQuiz = 'score' in evt;
                    const topic = course.topics.find((t) => t.id === evt.topicId);
                    return (
                      <li key={evt.id} className="flex items-center gap-3 text-sm">
                        <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                        <div className="flex-1">
                          <div className="text-on-surface">
                            {isQuiz ? '📝' : '💬'} {topic?.title || evt.topicId}
                            {isQuiz && ` — ${evt.score}/${evt.total}`}
                          </div>
                          <div className="text-xs text-on-surface-variant">
                            {new Date(evt.startedAt || evt.completedAt).toLocaleString()}
                          </div>
                        </div>
                      </li>
                    );
                  })}
              </ul>
            )}
          </Card>

          <Card>
            <CardTitle>🔍 Mistake Patterns</CardTitle>
            <CardSubtitle>Common error types Adapti has spotted</CardSubtitle>
            {allPatterns.length === 0 ? (
              <div className="mt-5 text-sm text-on-surface-variant">
                No mistake patterns detected yet. Keep learning — Adapti will surface them.
              </div>
            ) : (
              <ul className="mt-4 space-y-2">
                {allPatterns.map((p, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between p-3 rounded-2xl bg-surface-container-low"
                  >
                    <div className="text-sm text-on-surface">
                      <span className="font-medium capitalize">{p.pattern.replace('_', ' ')}</span>
                      <span className="text-on-surface-variant"> · {p.topic}</span>
                    </div>
                    <Badge tone={p.severity === 'severe' ? 'danger' : p.severity === 'moderate' ? 'warn' : 'info'}>
                      {p.severity}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
