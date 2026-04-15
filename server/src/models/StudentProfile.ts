// StudentProfile model: the adaptive memory powering pedagogy decisions.
import { Schema, model, Document, Types } from 'mongoose';

export interface ITopicMastery {
  topic: string;
  masteryLevel: number;
  lastAssessed: Date;
  evidenceCount: number;
}

export interface IWeakArea {
  topic: string;
  severity: 'mild' | 'moderate' | 'severe';
  mistakePatterns: string[];
  firstIdentified: Date;
  lastSeen: Date;
  occurrenceCount: number;
}

export type CourseTopicStatus = 'active' | 'completed' | 'remediation';

export interface ICourseProgress {
  courseId: string;
  topicSlug: string;
  status: CourseTopicStatus;
  masteryScore?: number;
  completedAt?: Date;
  lastFeedback?: string;
  attempts: number;
}

export interface IStyleStats {
  attempts: number;
  successes: number;
}

export type ProficiencyLevel = 'beginner' | 'intermediate' | 'advanced';

export type CourseKey = 'dsa' | 'calculus' | 'physics' | 'web';
export type Tier = 'school' | 'college';

export interface IStudentProfile extends Document {
  userId: Types.ObjectId;
  courseKey?: CourseKey;
  tier?: Tier;
  proficiencyLevel: ProficiencyLevel;
  topicsMastered: ITopicMastery[];
  weakAreas: IWeakArea[];
  preferredStyle: 'step_by_step' | 'analogy_based' | 'visual_hint' | 'auto';
  styleEffectiveness: {
    step_by_step: IStyleStats;
    analogy_based: IStyleStats;
    visual_hint: IStyleStats;
  };
  totalSessions: number;
  totalMessages: number;
  averageSessionDuration?: number;
  streakDays: number;
  lastActiveDate?: Date;
  currentMood: 'confident' | 'neutral' | 'frustrated' | 'confused';
  frustrationCount: number;
  courseProgress: ICourseProgress[];
}

const studentProfileSchema = new Schema<IStudentProfile>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },

  courseKey: {
    type: String,
    enum: ['dsa', 'calculus', 'physics', 'web'],
  },
  tier: {
    type: String,
    enum: ['school', 'college'],
  },

  proficiencyLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner',
  },

  topicsMastered: [{
    topic: String,
    masteryLevel: Number,
    lastAssessed: Date,
    evidenceCount: Number,
  }],

  weakAreas: [{
    topic: String,
    severity: { type: String, enum: ['mild', 'moderate', 'severe'] },
    mistakePatterns: [String],
    firstIdentified: Date,
    lastSeen: Date,
    occurrenceCount: Number,
  }],

  preferredStyle: {
    type: String,
    enum: ['step_by_step', 'analogy_based', 'visual_hint', 'auto'],
    default: 'auto',
  },
  styleEffectiveness: {
    step_by_step: { attempts: { type: Number, default: 0 }, successes: { type: Number, default: 0 } },
    analogy_based: { attempts: { type: Number, default: 0 }, successes: { type: Number, default: 0 } },
    visual_hint: { attempts: { type: Number, default: 0 }, successes: { type: Number, default: 0 } },
  },

  totalSessions: { type: Number, default: 0 },
  totalMessages: { type: Number, default: 0 },
  averageSessionDuration: Number,
  streakDays: { type: Number, default: 0 },
  lastActiveDate: Date,

  currentMood: {
    type: String,
    enum: ['confident', 'neutral', 'frustrated', 'confused'],
    default: 'neutral',
  },
  frustrationCount: { type: Number, default: 0 },

  courseProgress: [{
    courseId: { type: String, required: true },
    topicSlug: { type: String, required: true },
    status: { type: String, enum: ['active', 'completed', 'remediation'], default: 'active' },
    masteryScore: Number,
    completedAt: Date,
    lastFeedback: String,
    attempts: { type: Number, default: 0 },
  }],
});

export default model<IStudentProfile>('StudentProfile', studentProfileSchema);
