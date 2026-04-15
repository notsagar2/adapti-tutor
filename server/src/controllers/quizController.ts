// Practice controller: dual-mode (Quiz MCQs + Q&A Socratic interview).
import { Response } from 'express';
import Quiz from '../models/Quiz';
import StudentProfile from '../models/StudentProfile';
import { AuthRequest } from '../middleware/auth';
import {
  generateQuizQuestions,
  generateQuizFromWeakAreas,
  generateQAQuestion,
  evaluateQAResponse,
  extractConceptualGaps,
  WrongAnswerForGap,
  QATurn,
} from '../services/quizGenerator';
import {
  generateCodingProblem,
  evaluateCodingSubmission,
} from '../services/codingArena';
import { updateStudentProfile } from '../services/adaptiveEngine';

const CODING_ALLOWED_COURSES = ['dsa', 'web'];

const getOrCreateProfile = async (userId: string) => {
  let profile = await StudentProfile.findOne({ userId });
  if (!profile) profile = await StudentProfile.create({ userId });
  return profile;
};

const QA_MAX_TURNS = 5;
const QA_MASTERY_THRESHOLD = 85; // aiScore threshold for "deep mastery"
const QUIZ_MASTERY_THRESHOLD = 0.8;

export const generateQuiz = async (req: AuthRequest, res: Response) => {
  const {
    mode = 'quiz',
    source = 'weak_areas',
    topics,
    count = 5,
    title,
  } = req.body || {};
  const profile = await getOrCreateProfile(req.userId!);

  try {
    if (mode === 'coding') {
      // Resolve courseKey with a fallback chain: profile → request body → 'dsa'.
      // Guest users and pre-existing profiles may not have courseKey set, so
      // we accept it in the body and persist it so chat/quiz/next-step stay
      // in sync downstream.
      const bodyCourseKey = typeof req.body?.courseKey === 'string' ? req.body.courseKey : undefined;
      let effectiveCourseKey = profile.courseKey || bodyCourseKey || 'dsa';
      if (!CODING_ALLOWED_COURSES.includes(effectiveCourseKey)) {
        effectiveCourseKey = 'dsa';
      }
      if (profile.courseKey !== effectiveCourseKey) {
        profile.courseKey = effectiveCourseKey as any;
        await profile.save();
      }

      const topic =
        (Array.isArray(topics) && topics[0]) ||
        profile.weakAreas[0]?.topic ||
        (effectiveCourseKey === 'web' ? 'JavaScript essentials' : 'arrays');
      const language =
        (req.body?.language as string) ||
        (effectiveCourseKey === 'web' ? 'javascript' : 'python');

      const problem = await generateCodingProblem(
        topic,
        (profile.proficiencyLevel || 'beginner') as any,
        effectiveCourseKey,
        language
      );

      const practice = await Quiz.create({
        userId: req.userId,
        title: title || `Code: ${topic}`,
        mode: 'coding',
        topic,
        generatedFrom: Array.isArray(topics) && topics.length > 0 ? 'topic_review' : 'weak_areas',
        questions: [
          {
            questionText: problem.questionText,
            questionType: 'coding',
            options: [],
            correctAnswer: '',
            explanation: '',
            difficulty: problem.difficulty,
            targetedWeakArea: problem.targetedWeakArea,
            hint: problem.hint,
            starterCode: problem.starterCode,
            language: problem.language,
            testCases: problem.testCases,
            constraints: problem.constraints,
            expectedComplexity: problem.expectedComplexity,
          },
        ],
        totalQuestions: 1,
        questionResults: [],
      });

      return res.status(201).json({ quizId: practice._id, quiz: practice });
    }

    if (mode === 'qa') {
      const topic =
        (Array.isArray(topics) && topics[0]) ||
        profile.weakAreas[0]?.topic ||
        'general review';

      const first = await generateQAQuestion(topic, [], {
        proficiencyLevel: profile.proficiencyLevel,
        courseKey: profile.courseKey,
      });

      const practice = await Quiz.create({
        userId: req.userId,
        title: title || `Q&A: ${topic}`,
        mode: 'qa',
        topic,
        generatedFrom: Array.isArray(topics) && topics.length > 0 ? 'topic_review' : 'weak_areas',
        questions: [
          {
            questionText: first.questionText,
            questionType: 'open_ended',
            options: [],
            correctAnswer: '',
            explanation: '',
            difficulty: first.difficulty,
            targetedWeakArea: first.targetedWeakArea,
            hint: first.hint,
          },
        ],
        totalQuestions: 1,
        questionResults: [],
      });

      return res.status(201).json({ quizId: practice._id, quiz: practice });
    }

    // Quiz (MCQ) mode — unchanged semantics
    let questions;
    if (source === 'topic_review' && Array.isArray(topics) && topics.length > 0) {
      questions = await generateQuizQuestions(topics, count, {
        proficiencyLevel: profile.proficiencyLevel,
        courseKey: profile.courseKey,
      });
    } else {
      questions = await generateQuizFromWeakAreas(profile);
    }

    const quiz = await Quiz.create({
      userId: req.userId,
      title:
        title ||
        (source === 'topic_review' ? `Review: ${(topics || []).join(', ')}` : 'Weak-area quiz'),
      mode: 'quiz',
      topic: Array.isArray(topics) ? topics[0] : undefined,
      generatedFrom: source,
      questions,
      totalQuestions: questions.length,
      questionResults: [],
    });

    return res.status(201).json({ quizId: quiz._id, quiz });
  } catch (err: any) {
    console.error('[quizController] generate failed:', err?.message, err?.stack?.slice(0, 400));
    return res.status(502).json({ message: 'Practice generation failed', error: err.message });
  }
};

export const getQuiz = async (req: AuthRequest, res: Response) => {
  const quiz = await Quiz.findOne({ _id: req.params.quizId, userId: req.userId });
  if (!quiz) return res.status(404).json({ message: 'Practice not found' });
  return res.json({ quiz });
};

export const submitQuiz = async (req: AuthRequest, res: Response) => {
  const { answers = [], timeSpent = 0 } = req.body || {};
  const quiz = await Quiz.findOne({ _id: req.params.quizId, userId: req.userId });
  if (!quiz) return res.status(404).json({ message: 'Practice not found' });

  if (quiz.mode === 'qa') {
    return res.status(400).json({
      message: 'Q&A mode uses /qa-turn for incremental submission, not /submit',
    });
  }

  let correct = 0;
  const results = quiz.questions.map((q, i) => {
    const userAnswer = (answers[i] ?? '').toString();
    const isCorrect =
      userAnswer.trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase();
    if (isCorrect) correct += 1;
    return {
      questionId: (q as any)._id,
      userAnswer,
      isCorrect,
      timeSpent: 0,
    };
  });

  quiz.questionResults = results as any;
  quiz.score = quiz.totalQuestions > 0 ? correct / quiz.totalQuestions : 0;
  quiz.completedAt = new Date();
  quiz.timeSpent = timeSpent;
  await quiz.save();

  const profile = await getOrCreateProfile(req.userId!);

  const breakthroughs: string[] = [];
  const wrongs: WrongAnswerForGap[] = [];
  quiz.questions.forEach((q, i) => {
    if (!q.targetedWeakArea) return;
    if (results[i].isCorrect) {
      breakthroughs.push(q.targetedWeakArea);
    } else {
      wrongs.push({
        topic: q.targetedWeakArea,
        questionText: q.questionText || '',
        correctAnswer: q.correctAnswer || '',
        userAnswer: results[i].userAnswer || '',
        difficulty: q.difficulty || 'medium',
      });
    }
  });

  // Extract concrete conceptual gaps from the wrong answers (Gemini Flash).
  // Falls back to a structured label if extraction fails so weakAreas are
  // never polluted with raw question text.
  let conceptualGaps = await extractConceptualGaps(wrongs);
  if (conceptualGaps.length === 0 && wrongs.length > 0) {
    conceptualGaps = wrongs.map((w) => ({
      topic: w.topic,
      gap: `${w.difficulty} gap on ${w.topic}`,
      difficulty: w.difficulty,
    }));
  }

  const mistakesIdentified = conceptualGaps.map((g) => ({
    topic: g.topic,
    pattern: g.gap,
  }));

  await updateStudentProfile(profile, {
    breakthroughs,
    mistakesIdentified,
    wasSuccessful: (quiz.score ?? 0) >= QUIZ_MASTERY_THRESHOLD,
  });

  // Structured JSON response for UI rendering: score, per-question results,
  // the new conceptual gaps, and a delta payload the client can flash as a
  // "mastery update" toast.
  return res.json({
    mode: 'quiz',
    score: quiz.score,
    correct,
    total: quiz.totalQuestions,
    results,
    conceptualGaps,
    masteryDelta: {
      topicsReinforced: breakthroughs,
      newGaps: conceptualGaps.map((g) => `${g.topic}: ${g.gap}`),
      passed: (quiz.score ?? 0) >= QUIZ_MASTERY_THRESHOLD,
    },
  });
};

// Q&A Mode: one turn at a time. Accepts the user's answer to the CURRENT
// (last) open question, evaluates it, then either generates the next question
// or finalizes the session.
export const submitQATurn = async (req: AuthRequest, res: Response) => {
  const { answer = '', finish = false } = req.body || {};
  const quiz = await Quiz.findOne({ _id: req.params.quizId, userId: req.userId });
  if (!quiz) return res.status(404).json({ message: 'Practice not found' });
  if (quiz.mode !== 'qa') return res.status(400).json({ message: 'Not a Q&A session' });
  if (quiz.completedAt) return res.status(400).json({ message: 'Session already completed' });

  const topic = quiz.topic || quiz.questions[0]?.targetedWeakArea || 'general review';
  const currentIdx = quiz.questions.length - 1;
  const currentQ = quiz.questions[currentIdx];
  if (!currentQ) return res.status(400).json({ message: 'No active question' });

  // Evaluate the user's answer to the current question
  let evalResult;
  try {
    evalResult = await evaluateQAResponse(currentQ.questionText, answer, topic);
  } catch (err: any) {
    return res.status(502).json({ message: 'Evaluation failed', error: err.message });
  }

  const result = {
    questionId: (currentQ as any)._id,
    userAnswer: answer,
    isCorrect: evalResult.isCorrect,
    timeSpent: 0,
    aiScore: evalResult.aiScore,
    aiFeedback: evalResult.aiFeedback,
  };
  quiz.questionResults.push(result as any);

  // Store model answer inside the question's explanation for the results review.
  currentQ.explanation = evalResult.modelAnswer;

  const turnsDone = quiz.questionResults.length;
  const shouldStop = finish || turnsDone >= QA_MAX_TURNS;

  if (!shouldStop) {
    // Build history and ask the next question
    const history: QATurn[] = quiz.questions.slice(0, turnsDone).map((q, i) => ({
      question: q.questionText,
      answer: quiz.questionResults[i]?.userAnswer || '',
      aiScore: quiz.questionResults[i]?.aiScore,
      aiFeedback: quiz.questionResults[i]?.aiFeedback,
    }));

    try {
      const profile = await getOrCreateProfile(req.userId!);
      const next = await generateQAQuestion(topic, history, {
        proficiencyLevel: profile.proficiencyLevel,
        courseKey: profile.courseKey,
      });
      quiz.questions.push({
        questionText: next.questionText,
        questionType: 'open_ended' as any,
        options: [],
        correctAnswer: '',
        explanation: '',
        difficulty: next.difficulty,
        targetedWeakArea: next.targetedWeakArea,
        hint: next.hint,
      } as any);
      quiz.totalQuestions = quiz.questions.length;
      await quiz.save();

      return res.json({
        mode: 'qa',
        done: false,
        turn: turnsDone,
        evaluation: result,
        nextQuestion: quiz.questions[quiz.questions.length - 1],
      });
    } catch (err: any) {
      // If next-question generation fails, gracefully finalize instead of 500.
      console.error('Q&A next-question failed, finalizing:', err.message);
    }
  }

  // Finalize the session
  const scores = quiz.questionResults.map((r) => r.aiScore || 0);
  const avg = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  quiz.score = avg / 100; // normalize to 0..1 for consistency with quiz mode
  quiz.completedAt = new Date();
  await quiz.save();

  const profile = await getOrCreateProfile(req.userId!);
  const breakthroughs: string[] = [];
  const mistakesIdentified: { topic: string; pattern: string }[] = [];

  // For Q&A, a turn contributes to mastery only if aiScore >= 85 (deep green).
  // Sub-70 answers reinforce the weak area.
  quiz.questions.forEach((q, i) => {
    const r = quiz.questionResults[i];
    if (!r || !q.targetedWeakArea) return;
    if ((r.aiScore || 0) >= QA_MASTERY_THRESHOLD) {
      breakthroughs.push(q.targetedWeakArea);
    } else if ((r.aiScore || 0) < 70) {
      mistakesIdentified.push({
        topic: q.targetedWeakArea,
        pattern: `qa:${(q.questionText || '').slice(0, 60)}`,
      });
    }
  });

  await updateStudentProfile(profile, {
    breakthroughs,
    mistakesIdentified,
    wasSuccessful: avg >= QA_MASTERY_THRESHOLD,
  });

  return res.json({
    mode: 'qa',
    done: true,
    turn: turnsDone,
    evaluation: result,
    avgScore: avg,
    total: turnsDone,
  });
};

export const getPracticeStats = async (req: AuthRequest, res: Response) => {
  const topicFilter = (req.query.topic as string | undefined)?.trim().toLowerCase();

  const quizzes = await Quiz.find({
    userId: req.userId,
    completedAt: { $ne: null },
  }).select('mode topic questions questionResults score');

  const matchesTopic = (
    quizTopic: string | undefined,
    questionTopic: string | undefined
  ): boolean => {
    if (!topicFilter) return true;
    return (
      (quizTopic || '').toLowerCase() === topicFilter ||
      (questionTopic || '').toLowerCase() === topicFilter
    );
  };

  const stats = {
    topic: topicFilter || null,
    totalSessions: 0,
    quizSessions: 0,
    qaSessions: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    totalWrong: 0,
    byDifficulty: {
      easy: { correct: 0, total: 0 },
      medium: { correct: 0, total: 0 },
      hard: { correct: 0, total: 0 },
    } as Record<'easy' | 'medium' | 'hard', { correct: number; total: number }>,
    qaAvgScore: 0,
  };

  let qaScoreSum = 0;
  let qaScoreCount = 0;

  for (const quiz of quizzes) {
    // Count a session only if at least one of its questions matches the topic filter.
    const sessionMatches = quiz.questions.some((q) =>
      matchesTopic(quiz.topic, q.targetedWeakArea)
    );
    if (!sessionMatches) continue;

    stats.totalSessions++;
    if (quiz.mode === 'qa') stats.qaSessions++;
    else stats.quizSessions++;

    quiz.questionResults.forEach((r, i) => {
      const q = quiz.questions[i];
      if (!q) return;
      if (!matchesTopic(quiz.topic, q.targetedWeakArea)) return;
      stats.totalAnswered++;

      // For Q&A mode, treat aiScore >= 70 as "correct".
      const isCorrect =
        quiz.mode === 'qa' ? (r.aiScore ?? 0) >= 70 : !!r.isCorrect;

      if (isCorrect) stats.totalCorrect++;
      else stats.totalWrong++;

      const diff = (q.difficulty || 'medium') as 'easy' | 'medium' | 'hard';
      if (stats.byDifficulty[diff]) {
        stats.byDifficulty[diff].total++;
        if (isCorrect) stats.byDifficulty[diff].correct++;
      }

      if (quiz.mode === 'qa' && typeof r.aiScore === 'number') {
        qaScoreSum += r.aiScore;
        qaScoreCount++;
      }
    });
  }

  stats.qaAvgScore = qaScoreCount > 0 ? Math.round(qaScoreSum / qaScoreCount) : 0;

  return res.json(stats);
};

// Coding mode submission: statically trace code via Gemini, update mastery,
// and return a structured verdict the UI can render side-by-side with the
// editor. On "inefficient" or "wrong/partial" verdicts, the response carries
// triggerSocraticChat=true so the client can deep-link into a chat session
// pre-loaded with the optimization context.
export const submitCodingAttempt = async (req: AuthRequest, res: Response) => {
  const { code = '' } = req.body || {};
  const quiz = await Quiz.findOne({ _id: req.params.quizId, userId: req.userId });
  if (!quiz) return res.status(404).json({ message: 'Practice not found' });
  if (quiz.mode !== 'coding') {
    return res.status(400).json({ message: 'Not a coding session' });
  }
  const problem = quiz.questions[0];
  if (!problem) return res.status(400).json({ message: 'No problem attached' });

  let evalResult;
  try {
    evalResult = await evaluateCodingSubmission(
      {
        questionText: problem.questionText,
        language: problem.language || 'python',
        testCases: problem.testCases || [],
        expectedComplexity: problem.expectedComplexity || 'O(n)',
        targetedWeakArea: problem.targetedWeakArea,
      },
      String(code)
    );
  } catch (err: any) {
    return res.status(502).json({ message: 'Code evaluation failed', error: err.message });
  }

  // Persist the submission + verdict. We reuse questionResults so history
  // queries keep working, storing the verdict inside aiFeedback and the
  // passedCount normalized to 0..1 in aiScore.
  const normalizedScore =
    evalResult.totalCount > 0
      ? Math.round((evalResult.passedCount / evalResult.totalCount) * 100)
      : 0;

  quiz.questionResults = [
    {
      questionId: (problem as any)._id,
      userAnswer: String(code),
      isCorrect: evalResult.verdict === 'accepted',
      timeSpent: 0,
      aiScore: normalizedScore,
      aiFeedback: `[${evalResult.verdict}] ${evalResult.feedback}`,
    } as any,
  ];
  quiz.score = evalResult.verdict === 'accepted' ? 1 : evalResult.passedCount / Math.max(1, evalResult.totalCount);
  quiz.completedAt = new Date();
  await quiz.save();

  // Update mastery. Accepted → breakthrough. Anything else → mistakePattern
  // pulled from the Gemini-extracted conceptual gap.
  const profile = await getOrCreateProfile(req.userId!);
  const topicLabel = problem.targetedWeakArea || quiz.topic || 'coding';
  const breakthroughs: string[] = [];
  const mistakesIdentified: { topic: string; pattern: string }[] = [];

  if (evalResult.verdict === 'accepted') {
    breakthroughs.push(topicLabel);
  } else if (evalResult.conceptualGap) {
    mistakesIdentified.push({ topic: topicLabel, pattern: evalResult.conceptualGap });
  } else if (evalResult.verdict !== 'error') {
    mistakesIdentified.push({
      topic: topicLabel,
      pattern: `coding:${evalResult.verdict}`,
    });
  }

  await updateStudentProfile(profile, {
    breakthroughs,
    mistakesIdentified,
    wasSuccessful: evalResult.verdict === 'accepted',
  });

  return res.json({
    mode: 'coding',
    verdict: evalResult.verdict,
    passedCount: evalResult.passedCount,
    totalCount: evalResult.totalCount,
    testCaseResults: evalResult.testCaseResults,
    detectedComplexity: evalResult.detectedComplexity,
    expectedComplexity: problem.expectedComplexity,
    complexityMatchesExpected: evalResult.complexityMatchesExpected,
    conceptualGap: evalResult.conceptualGap,
    feedback: evalResult.feedback,
    nextStepSuggestion: evalResult.nextStepSuggestion,
    // When true, the client should offer a "Let's optimize this together"
    // button that opens a chat session seeded with the problem + code.
    triggerSocraticChat: evalResult.triggerSocraticChat,
    socraticSeed: evalResult.triggerSocraticChat
      ? {
          topic: topicLabel,
          problem: problem.questionText,
          studentCode: String(code),
          detectedComplexity: evalResult.detectedComplexity,
          expectedComplexity: problem.expectedComplexity,
          conceptualGap: evalResult.conceptualGap,
        }
      : null,
  });
};

export const getQuizHistory = async (req: AuthRequest, res: Response) => {
  const quizzes = await Quiz.find({ userId: req.userId })
    .sort({ _id: -1 })
    .limit(20)
    .select('title mode topic generatedFrom score totalQuestions completedAt');
  return res.json({ quizzes });
};
