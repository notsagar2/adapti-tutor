// Course model: a top-level curriculum (e.g. "JavaScript Fundamentals").
import { Schema, model, Document } from 'mongoose';

export type CourseTrack = 'university' | 'school';

export interface ICourse extends Document {
  courseId: string;
  title: string;
  description: string;
  track: CourseTrack;
  difficulty: string;
  estTime: string;
  tags: string[];
  createdAt: Date;
}

const courseSchema = new Schema<ICourse>({
  courseId: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  track: { type: String, enum: ['university', 'school'], default: 'university' },
  difficulty: { type: String, default: 'University' },
  estTime: { type: String, default: '2h' },
  tags: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
});

export default model<ICourse>('Course', courseSchema);
