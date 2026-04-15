// progressTracker — computes the "Today's Focus" for a student.
//
// This is the orchestration layer that turns the backend's memory of a
// student into a single next-action recommendation. It is what makes the
// app feel like a guided journey rather than an answer box.
//
// Decision priority:
//   1. An *active* (unfinished) conversation → "continue where you left off"
//   2. The most severe / most recent weak area → "let's crack this today"
//   3. A topic in the 0.4–0.69 mastery band → "push this over the finish line"
//   4. A topic already ≥ 0.7 but last assessed > 3 days ago → spaced refresher
//   5. Fallback → suggest a fresh foundational topic for their subject history

import { IStudentProfile } from '../models/StudentProfile';
import Conversation from '../models/Conversation';
import { getCurriculum, getCurriculumTopics, isTopicUnlocked, Level } from '../config/curriculum';

export type NextStepType =
  | 'continue_session'
  | 'weak_area'
  | 'reinforce'
  | 'refresher'
  | 'fresh_start';

export interface NextStep {
  type: NextStepType;
  topic: string;
  subject?: string;
  reason: string;
  cta: string;
  sessionId?: string;
  masteryLevel?: number;
  severity?: 'mild' | 'moderate' | 'severe';
}

const REFRESH_AGE_DAYS = 3;

const severityWeight = (s: 'mild' | 'moderate' | 'severe'): number =>
  s === 'severe' ? 3 : s === 'moderate' ? 2 : 1;

export const getNextStep = async (
  profile: IStudentProfile,
  userId: string
): Promise<NextStep> => {
  // 1. Active conversation → resume
  const active = await Conversation.findOne({ userId, isActive: true })
    .sort({ startedAt: -1 })
    .select('_id subject topic messages')
    .lean();

  if (active && (active as any).messages?.length > 0) {
    const topic = (active as any).topic || (active as any).subject || 'your session';
    return {
      type: 'continue_session',
      topic,
      subject: (active as any).subject,
      reason: `You have an unfinished conversation about ${topic}. Let's pick up where we left off.`,
      cta: 'Resume session →',
      sessionId: String((active as any)._id),
    };
  }

  // 2. Weak area — pick the one with highest severity × occurrenceCount
  if (profile.weakAreas.length > 0) {
    const ranked = [...profile.weakAreas].sort((a, b) => {
      const sA = severityWeight(a.severity) * (a.occurrenceCount || 1);
      const sB = severityWeight(b.severity) * (b.occurrenceCount || 1);
      return sB - sA;
    });
    const top = ranked[0];
    const seenTimes = top.occurrenceCount || 1;
    return {
      type: 'weak_area',
      topic: top.topic,
      reason:
        seenTimes > 1
          ? `You've hit ${top.topic} ${seenTimes} times — today's the day we crack it.`
          : `Last time, ${top.topic} tripped you up. Let's work through it together.`,
      cta: 'Tackle this today →',
      severity: top.severity,
    };
  }

  // 3. Mid-mastery topic (0.4 .. 0.69) → push over the 0.7 threshold
  const midMastery = profile.topicsMastered
    .filter((t) => (t.masteryLevel || 0) >= 0.4 && (t.masteryLevel || 0) < 0.7)
    .sort((a, b) => (b.masteryLevel || 0) - (a.masteryLevel || 0))[0];

  if (midMastery) {
    const pct = Math.round((midMastery.masteryLevel || 0) * 100);
    return {
      type: 'reinforce',
      topic: midMastery.topic,
      reason: `You're ${pct}% through ${midMastery.topic}. One more push will land you at mastery.`,
      cta: 'Finish it off →',
      masteryLevel: midMastery.masteryLevel,
    };
  }

  // 4. Refresher — something they mastered but haven't seen in a while
  const now = Date.now();
  const stale = profile.topicsMastered
    .filter((t) => {
      if ((t.masteryLevel || 0) < 0.7) return false;
      if (!t.lastAssessed) return false;
      const ageDays = (now - new Date(t.lastAssessed).getTime()) / (1000 * 60 * 60 * 24);
      return ageDays >= REFRESH_AGE_DAYS;
    })
    .sort(
      (a, b) => new Date(a.lastAssessed!).getTime() - new Date(b.lastAssessed!).getTime()
    )[0];

  if (stale) {
    const ageDays = Math.round(
      (now - new Date(stale.lastAssessed!).getTime()) / (1000 * 60 * 60 * 24)
    );
    return {
      type: 'refresher',
      topic: stale.topic,
      reason: `You haven't touched ${stale.topic} in ${ageDays} days. A quick refresher will lock it in.`,
      cta: 'Refresh this →',
      masteryLevel: stale.masteryLevel,
    };
  }

  // 5. Fresh start — pull a foundational topic from the student's enrolled
  // course + level curriculum. Skip topics already mastered so the suggestion
  // moves forward through the pool rather than repeating the same starter.
  const level = (profile.proficiencyLevel || 'beginner') as Level;
  const curriculum = getCurriculum(profile.courseKey as any);
  // Pick the first topic in the level pool that is (a) not yet mastered and
  // (b) has all its prerequisites satisfied. Falls back to the first unlocked
  // topic if everything in-level is either mastered or locked.
  const masteredSet = new Set(
    profile.topicsMastered
      .filter((t) => (t.masteryLevel || 0) >= 0.7)
      .map((t) => t.topic.toLowerCase())
  );
  const pool = getCurriculumTopics(profile.courseKey as any, level);
  const nextFromPool =
    pool.find(
      (t) =>
        !masteredSet.has(t.toLowerCase()) &&
        isTopicUnlocked(profile.courseKey as any, t, profile.topicsMastered as any)
    ) || pool[0];

  if (curriculum && nextFromPool) {
    return {
      type: 'fresh_start',
      topic: nextFromPool,
      subject: curriculum.title,
      reason:
        profile.totalSessions === 0
          ? `Welcome! Since you're starting ${curriculum.title} at the ${level} level, let's begin with ${nextFromPool}.`
          : `You're caught up on this ${level} track. Next foundational topic in ${curriculum.title}: ${nextFromPool}.`,
      cta: `Start ${nextFromPool} →`,
    };
  }

  return {
    type: 'fresh_start',
    topic: 'a foundational topic',
    reason:
      profile.totalSessions === 0
        ? "Welcome! Let's start with something foundational and build from there."
        : "You're all caught up. Want to explore something new?",
    cta: 'Start something new →',
  };
};
