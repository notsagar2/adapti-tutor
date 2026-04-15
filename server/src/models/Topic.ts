// Topic model: a single lesson node in a course DAG. Content is cached
// after first Gemini generation so subsequent users load instantly.
import { Schema, model, Document } from 'mongoose';

export interface ILessonModule {
  type: 'concept' | 'comparison' | 'syntax' | 'note';
  header?: string;
  body?: string;
  bullets?: string[];
  before?: string;
  after?: string;
  beforeLabel?: string;
  afterLabel?: string;
  language?: string;
  code?: string;
  tone?: 'info' | 'warn' | 'success';
}

export interface IVerification {
  type: 'conversational_nudge';
  prompt: string;
  rubric?: string;
}

export interface ILessonContent {
  topicMetadata: {
    difficulty: string;
    estTime: string;
  };
  intro?: string;
  modules: ILessonModule[];
  verification: IVerification;
  generatedAt: Date;
}

export interface ITopic extends Document {
  courseId: string;
  slug: string;
  title: string;
  summary: string;
  order: number;
  difficulty: string;
  estTime: string;
  prerequisites: string[]; // topic slugs within the same course
  content: ILessonContent | null;
  createdAt: Date;
}

const lessonModuleSchema = new Schema<ILessonModule>(
  {
    type: { type: String, enum: ['concept', 'comparison', 'syntax', 'note'], required: true },
    header: String,
    body: String,
    bullets: [String],
    before: String,
    after: String,
    beforeLabel: String,
    afterLabel: String,
    language: String,
    code: String,
    tone: { type: String, enum: ['info', 'warn', 'success'] },
  },
  { _id: false }
);

const topicSchema = new Schema<ITopic>({
  courseId: { type: String, required: true, index: true },
  slug: { type: String, required: true },
  title: { type: String, required: true },
  summary: { type: String, default: '' },
  order: { type: Number, default: 0 },
  difficulty: { type: String, default: 'University' },
  estTime: { type: String, default: '15m' },
  prerequisites: [{ type: String }],
  content: {
    type: {
      topicMetadata: {
        difficulty: String,
        estTime: String,
      },
      intro: String,
      modules: [lessonModuleSchema],
      verification: {
        type: { type: String, enum: ['conversational_nudge'] },
        prompt: String,
        rubric: String,
      },
      generatedAt: Date,
    },
    default: null,
  },
  createdAt: { type: Date, default: Date.now },
});

topicSchema.index({ courseId: 1, slug: 1 }, { unique: true });

export default model<ITopic>('Topic', topicSchema);
