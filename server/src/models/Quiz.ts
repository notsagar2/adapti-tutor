// Practice model: MCQ quizzes and Socratic Q&A sessions.
import { Schema, model, Document, Types } from 'mongoose';

export type PracticeMode = 'quiz' | 'qa' | 'coding';

export interface ITestCase {
  input: string;
  expected: string;
}

export interface IQuestion {
  questionText: string;
  questionType: 'mcq' | 'short_answer' | 'true_false' | 'open_ended' | 'coding';
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  targetedWeakArea?: string;
  hint?: string;
  // Coding-arena fields (only set when questionType === 'coding')
  starterCode?: string;
  language?: string;            // e.g. 'python', 'javascript'
  testCases?: ITestCase[];
  constraints?: string;
  expectedComplexity?: string;  // e.g. 'O(n)' — the complexity the student should aim for
}

export interface IQuestionResult {
  questionId: Types.ObjectId;
  userAnswer: string;
  isCorrect: boolean;
  timeSpent: number;
  aiScore?: number;
  aiFeedback?: string;
}

export interface IQuiz extends Document {
  userId: Types.ObjectId;
  title: string;
  mode: PracticeMode;
  topic?: string;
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
  questionType: { type: String, enum: ['mcq', 'short_answer', 'true_false', 'open_ended', 'coding'] },
  options: [String],
  correctAnswer: String,
  explanation: String,
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'] },
  targetedWeakArea: String,
  hint: String,
  starterCode: String,
  language: String,
  testCases: [{ input: String, expected: String }],
  constraints: String,
  expectedComplexity: String,
});

const quizSchema = new Schema<IQuiz>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: String,
  mode: { type: String, enum: ['quiz', 'qa', 'coding'], default: 'quiz' },
  topic: String,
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
    aiScore: Number,
    aiFeedback: String,
  }],
});

export default model<IQuiz>('Quiz', quizSchema);
