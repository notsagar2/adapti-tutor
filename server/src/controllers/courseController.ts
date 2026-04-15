// Course controller: list courses, fetch a course's skill tree with per-user
// status, fetch a single lesson (lazily generating content), and verify mastery.
import { Response } from 'express';
import Course from '../models/Course';
import Topic, { ITopic } from '../models/Topic';
import StudentProfile, { ICourseProgress, CourseTopicStatus } from '../models/StudentProfile';
import { AuthRequest } from '../middleware/auth';
import { ensureLessonContent } from '../services/lessonGenerator';
import { evaluateMastery } from '../services/masteryEvaluator';

const getOrCreateProfile = async (userId: string) => {
  let profile = await StudentProfile.findOne({ userId });
  if (!profile) profile = await StudentProfile.create({ userId });
  return profile;
};

// Resolves a topic's status for a given student by combining:
// 1. Explicit progress entries (completed / remediation / active)
// 2. Prerequisite gating (if any prereq isn't completed, node is locked)
type NodeState = 'locked' | CourseTopicStatus;

const resolveTopicStates = (
  topics: ITopic[],
  progress: ICourseProgress[],
  courseId: string
): Record<string, NodeState> => {
  const progressBySlug = new Map<string, ICourseProgress>();
  progress
    .filter((p) => p.courseId === courseId)
    .forEach((p) => progressBySlug.set(p.topicSlug, p));

  const state: Record<string, NodeState> = {};

  for (const t of topics) {
    const prereqs = t.prerequisites || [];
    const allPrereqsDone = prereqs.every(
      (slug) => progressBySlug.get(slug)?.status === 'completed'
    );

    const explicit = progressBySlug.get(t.slug);

    if (explicit?.status === 'completed') {
      state[t.slug] = 'completed';
    } else if (explicit?.status === 'remediation') {
      state[t.slug] = allPrereqsDone ? 'remediation' : 'locked';
    } else if (allPrereqsDone) {
      state[t.slug] = 'active';
    } else {
      state[t.slug] = 'locked';
    }
  }

  return state;
};

export const listCourses = async (_req: AuthRequest, res: Response) => {
  const courses = await Course.find({ track: 'university' }).sort({ createdAt: 1 });
  return res.json({ courses });
};

export const getCourse = async (req: AuthRequest, res: Response) => {
  const { courseId } = req.params;
  const course = await Course.findOne({ courseId });
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const topics = await Topic.find({ courseId }).sort({ order: 1 });
  const profile = await getOrCreateProfile(req.userId!);
  const states = resolveTopicStates(topics, profile.courseProgress, courseId);
  const progressBySlug = new Map(
    profile.courseProgress
      .filter((p) => p.courseId === courseId)
      .map((p) => [p.topicSlug, p])
  );

  const nodes = topics.map((t) => {
    const p = progressBySlug.get(t.slug);
    return {
      slug: t.slug,
      title: t.title,
      summary: t.summary,
      order: t.order,
      difficulty: t.difficulty,
      estTime: t.estTime,
      prerequisites: t.prerequisites,
      state: states[t.slug],
      masteryScore: p?.masteryScore,
      completedAt: p?.completedAt,
    };
  });

  const completed = nodes.filter((n) => n.state === 'completed').length;
  const total = nodes.length;

  return res.json({
    course,
    topics: nodes,
    summary: {
      completed,
      total,
      percent: total > 0 ? Math.round((completed / total) * 100) : 0,
    },
  });
};

export const getTopic = async (req: AuthRequest, res: Response) => {
  const { courseId, slug } = req.params;
  const topic = await Topic.findOne({ courseId, slug });
  if (!topic) return res.status(404).json({ message: 'Topic not found' });

  const profile = await getOrCreateProfile(req.userId!);

  // Gate: all prerequisites must be completed for this student.
  const progressForCourse = profile.courseProgress.filter((p) => p.courseId === courseId);
  const completedSet = new Set(
    progressForCourse.filter((p) => p.status === 'completed').map((p) => p.topicSlug)
  );
  const unmetPrereqs = (topic.prerequisites || []).filter((slug) => !completedSet.has(slug));
  if (unmetPrereqs.length > 0) {
    return res.status(403).json({
      message: 'Topic locked',
      unmetPrereqs,
    });
  }

  // Lazy content generation: first student to open this topic pays the Gemini
  // cost, everyone else loads the cached version instantly.
  try {
    await ensureLessonContent(topic);
  } catch (err: any) {
    return res
      .status(502)
      .json({ message: 'Lesson generation failed', error: err.message });
  }

  const existing = progressForCourse.find((p) => p.topicSlug === slug);
  const currentState: CourseTopicStatus =
    existing?.status === 'completed'
      ? 'completed'
      : existing?.status === 'remediation'
      ? 'remediation'
      : 'active';

  // Track that the student has at least opened this topic.
  if (!existing) {
    profile.courseProgress.push({
      courseId,
      topicSlug: slug,
      status: 'active',
      attempts: 0,
    } as ICourseProgress);
    await profile.save();
  }

  return res.json({
    topic: {
      slug: topic.slug,
      title: topic.title,
      summary: topic.summary,
      difficulty: topic.difficulty,
      estTime: topic.estTime,
      prerequisites: topic.prerequisites,
      content: topic.content,
    },
    progress: {
      status: currentState,
      masteryScore: existing?.masteryScore,
      attempts: existing?.attempts || 0,
      lastFeedback: existing?.lastFeedback,
    },
  });
};

// Theory-only completion: user finished reading the lesson and clicked Done.
// Marks the topic completed, stamps topicsMastered so the adaptive engine,
// chat context and quiz generator all know this topic is learned, and returns
// the list of newly-unlocked dependent topics.
export const completeTopic = async (req: AuthRequest, res: Response) => {
  const { courseId, slug } = req.params;

  const topic = await Topic.findOne({ courseId, slug });
  if (!topic) return res.status(404).json({ message: 'Topic not found' });

  const profile = await getOrCreateProfile(req.userId!);

  // Gate: prerequisites must already be completed.
  const completedSlugs = new Set(
    profile.courseProgress
      .filter((p) => p.courseId === courseId && p.status === 'completed')
      .map((p) => p.topicSlug)
  );
  const unmet = (topic.prerequisites || []).filter((s) => !completedSlugs.has(s));
  if (unmet.length > 0) {
    return res.status(403).json({ message: 'Topic locked', unmetPrereqs: unmet });
  }

  let entry = profile.courseProgress.find(
    (p) => p.courseId === courseId && p.topicSlug === slug
  );
  if (!entry) {
    profile.courseProgress.push({
      courseId,
      topicSlug: slug,
      status: 'completed',
      attempts: 1,
      masteryScore: 100,
      completedAt: new Date(),
    } as ICourseProgress);
  } else {
    entry.status = 'completed';
    entry.attempts = (entry.attempts || 0) + 1;
    entry.masteryScore = Math.max(entry.masteryScore || 0, 100);
    entry.completedAt = new Date();
  }

  // Feed topicsMastered so downstream AI (chat / quiz generator / adaptive
  // engine) knows this topic is learned.
  const mastered = profile.topicsMastered.find((t) => t.topic === topic.title);
  if (mastered) {
    mastered.masteryLevel = Math.max(mastered.masteryLevel || 0, 1);
    mastered.lastAssessed = new Date();
    mastered.evidenceCount = (mastered.evidenceCount || 0) + 1;
  } else {
    profile.topicsMastered.push({
      topic: topic.title,
      masteryLevel: 1,
      lastAssessed: new Date(),
      evidenceCount: 1,
    });
  }

  await profile.save();

  // Compute newly-unlocked dependent topics.
  completedSlugs.add(slug);
  const siblings = await Topic.find({ courseId });
  const unlocked = siblings
    .filter((s) => (s.prerequisites || []).includes(slug))
    .filter((s) => (s.prerequisites || []).every((pr) => completedSlugs.has(pr)))
    .map((s) => ({ slug: s.slug, title: s.title }));

  return res.json({
    status: 'completed',
    topic: { slug: topic.slug, title: topic.title },
    unlocked,
  });
};

export const verifyTopic = async (req: AuthRequest, res: Response) => {
  const { courseId, slug } = req.params;
  const { answer = '' } = req.body || {};
  if (!answer || typeof answer !== 'string' || answer.trim().length < 5) {
    return res
      .status(400)
      .json({ message: 'Please write a few sentences before submitting.' });
  }

  const topic = await Topic.findOne({ courseId, slug });
  if (!topic) return res.status(404).json({ message: 'Topic not found' });
  if (!topic.content) {
    return res.status(409).json({ message: 'Lesson has not been generated yet' });
  }

  let result;
  try {
    result = await evaluateMastery(topic, answer);
  } catch (err: any) {
    return res
      .status(502)
      .json({ message: 'Mastery evaluation failed', error: err.message });
  }

  const profile = await getOrCreateProfile(req.userId!);
  let entry = profile.courseProgress.find(
    (p) => p.courseId === courseId && p.topicSlug === slug
  );
  if (!entry) {
    entry = {
      courseId,
      topicSlug: slug,
      status: 'active',
      attempts: 0,
    } as ICourseProgress;
    profile.courseProgress.push(entry);
    entry = profile.courseProgress[profile.courseProgress.length - 1];
  }

  entry.attempts = (entry.attempts || 0) + 1;
  entry.masteryScore = Math.max(entry.masteryScore || 0, result.score);
  entry.lastFeedback = result.feedback;
  entry.status = result.verdict;
  if (result.verdict === 'completed') {
    entry.completedAt = new Date();
    const alreadyMastered = profile.topicsMastered.find((t) => t.topic === topic.title);
    if (alreadyMastered) {
      alreadyMastered.masteryLevel = Math.max(
        alreadyMastered.masteryLevel || 0,
        result.score / 100
      );
      alreadyMastered.lastAssessed = new Date();
      alreadyMastered.evidenceCount = (alreadyMastered.evidenceCount || 0) + 1;
    } else {
      profile.topicsMastered.push({
        topic: topic.title,
        masteryLevel: result.score / 100,
        lastAssessed: new Date(),
        evidenceCount: 1,
      });
    }
  }

  await profile.save();

  // Compute which dependent topics this completion just unlocked.
  let unlocked: string[] = [];
  if (result.verdict === 'completed') {
    const siblings = await Topic.find({ courseId });
    const completedSlugs = new Set(
      profile.courseProgress
        .filter((p) => p.courseId === courseId && p.status === 'completed')
        .map((p) => p.topicSlug)
    );
    unlocked = siblings
      .filter((s) => (s.prerequisites || []).includes(slug))
      .filter((s) => (s.prerequisites || []).every((pr) => completedSlugs.has(pr)))
      .map((s) => s.slug);
  }

  return res.json({
    score: result.score,
    verdict: result.verdict,
    feedback: result.feedback,
    missedConcepts: result.missedConcepts,
    unlocked,
  });
};
