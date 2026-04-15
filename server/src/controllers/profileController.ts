// Profile controller: get profile, update preferences, analytics, weak areas, next step.
import { Response } from 'express';
import StudentProfile from '../models/StudentProfile';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { getNextStep } from '../services/progressTracker';
import { ALLOWED_COURSE_KEYS, ALLOWED_TIERS } from '../config/curriculum';

const getOrCreateProfile = async (userId: string) => {
  let profile = await StudentProfile.findOne({ userId });
  if (!profile) profile = await StudentProfile.create({ userId });
  return profile;
};

export const getProfile = async (req: AuthRequest, res: Response) => {
  const profile = await getOrCreateProfile(req.userId!);
  const user = await User.findById(req.userId).select('-passwordHash');
  return res.json({ profile, user });
};

export const updatePreferences = async (req: AuthRequest, res: Response) => {
  const { preferredStyle, proficiencyLevel, courseKey, tier } = req.body || {};
  const allowedStyles = ['step_by_step', 'analogy_based', 'visual_hint', 'auto'];
  const allowedLevels = ['beginner', 'intermediate', 'advanced'];

  if (preferredStyle && !allowedStyles.includes(preferredStyle)) {
    return res.status(400).json({ message: 'Invalid preferredStyle' });
  }
  if (proficiencyLevel && !allowedLevels.includes(proficiencyLevel)) {
    return res.status(400).json({ message: 'Invalid proficiencyLevel' });
  }
  if (courseKey && !ALLOWED_COURSE_KEYS.includes(courseKey)) {
    return res.status(400).json({ message: 'Invalid courseKey' });
  }
  if (tier && !ALLOWED_TIERS.includes(tier)) {
    return res.status(400).json({ message: 'Invalid tier' });
  }

  const profile = await getOrCreateProfile(req.userId!);
  if (preferredStyle) profile.preferredStyle = preferredStyle;
  if (proficiencyLevel) profile.proficiencyLevel = proficiencyLevel;
  if (courseKey) profile.courseKey = courseKey;
  if (tier) profile.tier = tier;
  await profile.save();
  return res.json({ profile });
};

export const getAnalytics = async (req: AuthRequest, res: Response) => {
  const profile = await getOrCreateProfile(req.userId!);
  const masteredCount = profile.topicsMastered.length;
  const weakCount = profile.weakAreas.length;
  const avgMastery =
    masteredCount > 0
      ? profile.topicsMastered.reduce((s, t) => s + (t.masteryLevel || 0), 0) / masteredCount
      : 0;

  const fullyMastered = profile.topicsMastered.filter((t) => (t.masteryLevel || 0) >= 0.7).length;

  return res.json({
    proficiencyLevel: profile.proficiencyLevel,
    totalSessions: profile.totalSessions,
    totalMessages: profile.totalMessages,
    streakDays: profile.streakDays,
    currentMood: profile.currentMood,
    frustrationCount: profile.frustrationCount,
    preferredStyle: profile.preferredStyle,
    masteredCount,
    fullyMastered,
    weakCount,
    avgMastery,
    topicsMastered: profile.topicsMastered,
    weakAreas: profile.weakAreas,
    styleEffectiveness: profile.styleEffectiveness,
  });
};

export const getWeakAreas = async (req: AuthRequest, res: Response) => {
  const profile = await getOrCreateProfile(req.userId!);
  return res.json({ weakAreas: profile.weakAreas });
};

// "Today's focus" — the single next-action recommendation that drives the
// guided-journey dashboard card.
export const nextStep = async (req: AuthRequest, res: Response) => {
  const profile = await getOrCreateProfile(req.userId!);
  const step = await getNextStep(profile, req.userId!);
  return res.json({ nextStep: step });
};
