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

export interface IStyleStats {
  attempts: number;
  successes: number;
}

export interface IStudentProfile extends Document {
  userId: Types.ObjectId;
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
}

const studentProfileSchema = new Schema<IStudentProfile>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },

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
});

export default model<IStudentProfile>('StudentProfile', studentProfileSchema);
