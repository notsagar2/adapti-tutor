// Quiz model: adaptively generated questions and results.
import { Schema, model, Document, Types } from 'mongoose';

export interface IQuestion {
  questionText: string;
  questionType: 'mcq' | 'short_answer' | 'true_false';
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  targetedWeakArea?: string;
  hint?: string;
}

export interface IQuestionResult {
  questionId: Types.ObjectId;
  userAnswer: string;
  isCorrect: boolean;
  timeSpent: number;
}

export interface IQuiz extends Document {
  userId: Types.ObjectId;
  title: string;
  generatedFrom: 'weak_areas' | 'topic_review' | 'comprehensive';
  questions: IQuestion[];
  score?: number;
  totalQuestions: number;
  completedAt?: Date;
  timeSpent?: number;
  questionResults: IQuestionResult[];
}

const questionSchema = new Schema<IQuestion>({
  questionText: String,
  questionType: { type: String, enum: ['mcq', 'short_answer', 'true_false'] },
  options: [String],
  correctAnswer: String,
  explanation: String,
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'] },
  targetedWeakArea: String,
  hint: String,
});

const quizSchema = new Schema<IQuiz>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: String,
  generatedFrom: {
    type: String,
    enum: ['weak_areas', 'topic_review', 'comprehensive'],
  },
  questions: [questionSchema],

  score: Number,
  totalQuestions: Number,
  completedAt: Date,
  timeSpent: Number,
  questionResults: [{
    questionId: Schema.Types.ObjectId,
    userAnswer: String,
    isCorrect: Boolean,
    timeSpent: Number,
  }],
});

export default model<IQuiz>('Quiz', quizSchema);
