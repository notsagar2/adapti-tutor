# CLAUDE.md — Adaptive AI Virtual Tutor (Adapti Tutor)

> **Purpose**: This file provides context for AI assistants (Claude, Copilot, etc.) working on this codebase. It defines architecture decisions, coding patterns, and the pedagogical philosophy that drives every feature.

---

## 1. Project Identity

### 1.1 What We're Building
**Adapti Tutor** is an AI-powered educational platform that provides personalized, Socratic-style tutoring. Unlike generic chatbots, Adapti Tutor acts as a **mentor** — it guides students toward understanding rather than dispensing answers.

### 1.2 Core Philosophy
```
"Never give the fish. Teach how to fish. Then ask: why does the fish swim?"
```
The AI must:
1. **Probe** before explaining
2. **Scaffold** understanding incrementally
3. **Celebrate** breakthroughs, not just correct answers
4. **Remember** past struggles to inform future sessions

---

## 2. Technical Architecture

### 2.1 Stack Overview
```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
│  Next.js 14+ (App Router) • Tailwind CSS • Framer Motion   │
├─────────────────────────────────────────────────────────────┤
│                        BACKEND                              │
│  Node.js • Express.js • REST API                           │
├─────────────────────────────────────────────────────────────┤
│                       DATABASE                              │
│  MongoDB (Mongoose ODM)                                     │
├─────────────────────────────────────────────────────────────┤
│                     AI INTEGRATION                          │
│  Google Gemini 1.5 Pro / 2.0 Flash via @google/generative-ai│
└─────────────────────────────────────────────────────────────┘
```

### 2.2 Directory Structure
```
adapti-tutor/
├── .claude/
│   └── claude.md                    # Claude AI project instructions
├── .env.example
├── .gitignore
├── README.md
├── docker-compose.yml               # MongoDB + Redis containers
├── package.json                     # Root package.json (workspaces)
│
├── server/
│   ├── package.json
│   ├── tsconfig.json
│   ├── nodemon.json
│   └── src/
│       ├── server.ts                # Entry point
│       ├── app.ts                   # Express app setup
│       │
│       ├── config/
│       │   ├── index.ts             # Export all configs
│       │   ├── db.ts                # MongoDB connection
│       │   ├── gemini.ts            # Gemini AI client setup
│       │   └── constants.ts         # App-wide constants
│       │
│       ├── models/
│       │   ├── index.ts             # Export all models
│       │   ├── User.ts
│       │   ├── StudentProfile.ts
│       │   ├── Conversation.ts
│       │   ├── Quiz.ts
│       │   └── LearningEvent.ts     # Tracks all learning interactions
│       │
│       ├── controllers/
│       │   ├── authController.ts
│       │   ├── chatController.ts
│       │   ├── profileController.ts
│       │   └── quizController.ts
│       │
│       ├── routes/
│       │   ├── index.ts             # Route aggregator
│       │   ├── authRoutes.ts
│       │   ├── chatRoutes.ts
│       │   ├── profileRoutes.ts
│       │   └── quizRoutes.ts
│       │
│       ├── middleware/
│       │   ├── auth.ts              # JWT verification
│       │   ├── errorHandler.ts
│       │   ├── rateLimiter.ts
│       │   └── validateRequest.ts   # Request validation
│       │
│       ├── services/
│       │   ├── geminiService.ts
│       │   ├── adaptiveEngine.ts    # Teaching style selector
│       │   ├── quizGenerator.ts
│       │   ├── progressTracker.ts   # Calculate & update progress
│       │   └── conversationManager.ts # Multi-turn context handling
│       │
│       ├── prompts/
│       │   ├── index.ts             # Prompt loader & builder
│       │   ├── mentorBase.txt
│       │   ├── stepByStep.txt
│       │   ├── analogyBased.txt
│       │   ├── visualHint.txt
│       │   ├── socratic.txt         # Question-based guidance
│       │   └── quizPrompt.txt       # Quiz generation prompt
│       │
│       ├── utils/
│       │   ├── index.ts
│       │   ├── scoreCalculator.ts   # Mastery scores
│       │   ├── topicExtractor.ts    # Extract topics from conversations
│       │   └── responseParser.ts    # Parse Gemini responses
│       │
│       └── types/
│           ├── index.ts
│           ├── user.types.ts
│           ├── chat.types.ts
│           ├── quiz.types.ts
│           └── adaptive.types.ts
│
└── client/
    ├── package.json
    ├── tsconfig.json
    ├── next.config.js
    ├── tailwind.config.ts
    ├── postcss.config.js
    ├── .eslintrc.json
    │
    ├── public/
    │   ├── images/
    │   └── icons/
    │
    ├── app/
    │   ├── layout.tsx               # Root layout
    │   ├── page.tsx                 # Landing page
    │   ├── globals.css
    │   │
    │   ├── (auth)/
    │   │   ├── layout.tsx           # Auth layout (no sidebar)
    │   │   ├── login/page.tsx
    │   │   └── signup/page.tsx
    │   │
    │   ├── (main)/                  # Protected routes
    │   │   ├── layout.tsx           # Main layout (with sidebar)
    │   │   ├── dashboard/page.tsx
    │   │   ├── chat/
    │   │   │   ├── page.tsx         # New chat
    │   │   │   └── [sessionId]/page.tsx
    │   │   ├── quiz/
    │   │   │   ├── page.tsx         # Quiz list
    │   │   │   └── [quizId]/page.tsx
    │   │   ├── progress/page.tsx    # Detailed progress view
    │   │   └── settings/page.tsx
    │   │
    │   └── api/
    │       └── health/route.ts
    │
    ├── components/
    │   ├── chat/                    # ChatWindow, MessageBubble, MessageInput,
    │   │                            # TypingIndicator, QuickActions, SessionSummary,
    │   │                            # TeachingStyleBadge, ContextPanel
    │   ├── dashboard/               # ProgressOverview, WeakAreasCard, MasteryChart,
    │   │                            # RecentSessions, QuizPrompt, LearningStyleCard,
    │   │                            # StreakCounter, TopicCloud
    │   ├── quiz/                    # QuizContainer, QuestionCard, AnswerOptions,
    │   │                            # QuizResults, QuizProgress, ExplanationModal
    │   ├── progress/                # TopicTimeline, SkillTree, MistakePatterns
    │   ├── ui/                      # Button, Input, Card, Modal, Avatar, Badge,
    │   │                            # Tooltip, Skeleton, Toast, ProgressRing
    │   └── layout/                  # Navbar, Sidebar, Footer, MobileNav
    │
    ├── hooks/                       # useChat, useStudentProfile, useQuiz,
    │                                # useProgress, useAuth
    ├── store/                       # Zustand: useAuthStore, useChatStore, useProfileStore
    ├── lib/                         # api-client, constants, animations, utils
    └── types/                       # index, student, chat, quiz
```

---

## 3. Database Schemas (MongoDB)

### 3.1 User Schema
```javascript
// models/User.js
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['student', 'teacher', 'admin'], default: 'student' },
  createdAt: { type: Date, default: Date.now },
  lastLogin: Date,
});
```

### 3.2 StudentProfile Schema (The Adaptive Memory)
```javascript
// models/StudentProfile.js
const studentProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // === KNOWLEDGE STATE ===
  topicsMastered: [{
    topic: String,           // e.g., "quadratic_equations"
    masteryLevel: Number,    // 0.0 to 1.0
    lastAssessed: Date,
    evidenceCount: Number,   // How many correct answers
  }],
  
  weakAreas: [{
    topic: String,
    severity: { type: String, enum: ['mild', 'moderate', 'severe'] },
    mistakePatterns: [String],  // e.g., ["sign_errors", "forgot_formula"]
    firstIdentified: Date,
    lastSeen: Date,
    occurrenceCount: Number,
  }],
  
  // === LEARNING PREFERENCES ===
  preferredStyle: {
    type: String,
    enum: ['step_by_step', 'analogy_based', 'visual_hint', 'auto'],
    default: 'auto'
  },
  styleEffectiveness: {
    step_by_step: { attempts: Number, successes: Number },
    analogy_based: { attempts: Number, successes: Number },
    visual_hint: { attempts: Number, successes: Number },
  },
  
  // === SESSION METRICS ===
  totalSessions: { type: Number, default: 0 },
  totalMessages: { type: Number, default: 0 },
  averageSessionDuration: Number,  // in minutes
  streakDays: { type: Number, default: 0 },
  lastActiveDate: Date,
  
  // === EMOTIONAL/ENGAGEMENT STATE ===
  currentMood: {
    type: String,
    enum: ['confident', 'neutral', 'frustrated', 'confused'],
    default: 'neutral'
  },
  frustrationCount: { type: Number, default: 0 },  // Resets each session
});
```

### 3.3 Conversation Schema
```javascript
// models/Conversation.js
const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  
  // === MESSAGE METADATA ===
  pedagogyStyle: String,        // Which style was used for this response
  topicsCovered: [String],
  wasHelpful: Boolean,          // User feedback (optional)
  containedMistake: Boolean,    // Did user message contain an error?
  mistakeType: String,          // Classification of the mistake
});

const conversationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },  // e.g., "Mathematics", "Physics"
  topic: String,                               // e.g., "Calculus - Derivatives"
  
  messages: [messageSchema],
  
  // === SESSION SUMMARY ===
  summary: String,              // AI-generated session summary
  topicsDiscussed: [String],
  mistakesIdentified: [{
    topic: String,
    pattern: String,
    corrected: Boolean,
  }],
  breakthroughs: [String],      // Moments of understanding
  
  startedAt: { type: Date, default: Date.now },
  endedAt: Date,
  isActive: { type: Boolean, default: true },
});
```

### 3.4 Quiz Schema
```javascript
// models/Quiz.js
const questionSchema = new mongoose.Schema({
  questionText: String,
  questionType: { type: String, enum: ['mcq', 'short_answer', 'true_false'] },
  options: [String],            // For MCQ
  correctAnswer: String,
  explanation: String,
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'] },
  targetedWeakArea: String,     // Links to weakAreas.topic
  hint: String,
});

const quizSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: String,
  generatedFrom: {
    type: String,
    enum: ['weak_areas', 'topic_review', 'comprehensive'],
  },
  questions: [questionSchema],
  
  // === RESULTS ===
  score: Number,
  totalQuestions: Number,
  completedAt: Date,
  timeSpent: Number,            // in seconds
  questionResults: [{
    questionId: mongoose.Schema.Types.ObjectId,
    userAnswer: String,
    isCorrect: Boolean,
    timeSpent: Number,
  }],
});
```

---

## 4. Gemini Integration Patterns

### 4.1 Client Setup
```javascript
// server/config/gemini.js
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const geminiPro = genAI.getGenerativeModel({ 
  model: 'gemini-1.5-pro',
  generationConfig: {
    temperature: 0.7,
    topP: 0.9,
    maxOutputTokens: 2048,
  },
});

export const geminiFlash = genAI.getGenerativeModel({ 
  model: 'gemini-2.0-flash-exp',
  generationConfig: {
    temperature: 0.8,
    maxOutputTokens: 1024,
  },
});

// Use Pro for complex explanations, Flash for quick interactions
```

### 4.2 System Prompt Architecture
```javascript
// server/services/geminiService.js

const buildSystemPrompt = (studentProfile, pedagogyStyle, conversationContext) => {
  const basePrompt = `
###ROLE###
You are ADAPTI, a patient and encouraging virtual tutor. You are NOT a chatbot — you are a MENTOR.

###CORE RULES###
1. NEVER give direct answers immediately
2. Ask probing questions to understand the student's current thinking
3. Celebrate effort and progress, not just correctness
4. If the student is frustrated (3+ wrong attempts), offer a smaller hint
5. Always end with a question or a gentle challenge

###STUDENT CONTEXT###
Name: ${studentProfile.name}
Current Mood: ${studentProfile.currentMood}
Weak Areas: ${studentProfile.weakAreas.map(w => w.topic).join(', ') || 'None identified yet'}
Topics Mastered: ${studentProfile.topicsMastered.map(t => t.topic).join(', ') || 'Building foundations'}
Preferred Style: ${studentProfile.preferredStyle}
Frustration Level: ${studentProfile.frustrationCount}/5

###CONVERSATION HISTORY SUMMARY###
${conversationContext.summary || 'New session'}
`;

  const stylePrompts = {
    step_by_step: `
###PEDAGOGY: STEP-BY-STEP###
Break down every concept into micro-steps:
1. State the current step clearly
2. Ask if they understand before proceeding
3. Use numbered lists for processes
4. Provide checkpoints: "So far we have... does this make sense?"

Example:
User: "How do I solve x² + 5x + 6 = 0?"
Assistant: "Great question! Let's break this down step by step. 🎯

**Step 1**: First, let's identify what type of equation this is. Looking at x² + 5x + 6 = 0, what do you notice about the highest power of x?"
`,
    analogy_based: `
###PEDAGOGY: ANALOGY-BASED###
Connect abstract concepts to real-world experiences:
1. Start with a relatable scenario
2. Map the abstract to the concrete
3. Ask the student to extend the analogy
4. Reveal the formal concept after understanding clicks

Example:
User: "What is a derivative?"
Assistant: "Imagine you're driving a car and looking at your speedometer. 🚗

The speedometer doesn't tell you how FAR you've traveled — it tells you how FAST you're going RIGHT NOW.

If your position is like a function, what do you think the derivative might represent in this car analogy?"
`,
    visual_hint: `
###PEDAGOGY: VISUAL HINT###
Use ASCII diagrams, spatial reasoning, and visual metaphors:
1. Draw simple ASCII representations when helpful
2. Describe visual transformations
3. Use emoji as visual anchors
4. Ask students to "picture" or "imagine"

Example:
User: "I don't understand negative exponents"
Assistant: "Let's visualize this! Picture a number line:

\`\`\`
... 2⁻² | 2⁻¹ | 2⁰ | 2¹ | 2² | 2³ ...
   1/4    1/2    1    2    4    8
\`\`\`

As we move RIGHT (→), we multiply by 2.
As we move LEFT (←), we... do what? 🤔"
`,
  };

  return basePrompt + (stylePrompts[pedagogyStyle] || stylePrompts.step_by_step);
};
```

### 4.3 Adaptive Engine Logic
```javascript
// server/services/adaptiveEngine.js

export const selectPedagogyStyle = (studentProfile, recentMessages) => {
  // If student has explicit preference, respect it (unless 'auto')
  if (studentProfile.preferredStyle !== 'auto') {
    return studentProfile.preferredStyle;
  }

  // Calculate effectiveness scores
  const effectiveness = {};
  for (const style of ['step_by_step', 'analogy_based', 'visual_hint']) {
    const data = studentProfile.styleEffectiveness[style];
    if (data.attempts > 0) {
      effectiveness[style] = data.successes / data.attempts;
    } else {
      effectiveness[style] = 0.5; // Neutral starting point
    }
  }

  // Boost based on current state
  if (studentProfile.frustrationCount >= 3) {
    effectiveness['analogy_based'] *= 1.3; // Analogies help frustrated students
  }
  
  if (studentProfile.currentMood === 'confused') {
    effectiveness['step_by_step'] *= 1.2; // Break it down when confused
  }

  // Check recent message patterns
  const recentText = recentMessages.slice(-3).map(m => m.content).join(' ').toLowerCase();
  if (recentText.includes('show me') || recentText.includes('picture') || recentText.includes('diagram')) {
    effectiveness['visual_hint'] *= 1.5;
  }

  // Select highest scoring style
  return Object.entries(effectiveness)
    .sort(([,a], [,b]) => b - a)[0][0];
};

export const detectMistakePattern = async (userMessage, topic, geminiFlash) => {
  const prompt = `
Analyze this student response for common mistake patterns.
Topic: ${topic}
Student said: "${userMessage}"

Respond in JSON:
{
  "containsMistake": boolean,
  "mistakeType": "conceptual" | "computational" | "procedural" | "notation" | null,
  "specificPattern": string | null,  // e.g., "sign_error", "forgot_to_distribute"
  "confidence": number  // 0-1
}
`;
  
  const result = await geminiFlash.generateContent(prompt);
  return JSON.parse(result.response.text());
};

export const updateStudentProfile = async (profile, sessionData) => {
  // Update weak areas
  for (const mistake of sessionData.mistakesIdentified) {
    const existing = profile.weakAreas.find(w => w.topic === mistake.topic);
    if (existing) {
      existing.occurrenceCount++;
      existing.lastSeen = new Date();
      if (!existing.mistakePatterns.includes(mistake.pattern)) {
        existing.mistakePatterns.push(mistake.pattern);
      }
    } else {
      profile.weakAreas.push({
        topic: mistake.topic,
        severity: 'mild',
        mistakePatterns: [mistake.pattern],
        firstIdentified: new Date(),
        lastSeen: new Date(),
        occurrenceCount: 1,
      });
    }
  }

  // Update mastery for breakthroughs
  for (const topic of sessionData.breakthroughs) {
    const existing = profile.topicsMastered.find(t => t.topic === topic);
    if (existing) {
      existing.masteryLevel = Math.min(1.0, existing.masteryLevel + 0.1);
      existing.evidenceCount++;
    } else {
      profile.topicsMastered.push({
        topic,
        masteryLevel: 0.3,
        lastAssessed: new Date(),
        evidenceCount: 1,
      });
    }
    
    // Remove from weak areas if mastery is high
    profile.weakAreas = profile.weakAreas.filter(w => 
      w.topic !== topic || profile.topicsMastered.find(t => t.topic === topic)?.masteryLevel < 0.7
    );
  }

  // Update style effectiveness
  const usedStyle = sessionData.pedagogyStyle;
  if (usedStyle && sessionData.wasSuccessful !== undefined) {
    profile.styleEffectiveness[usedStyle].attempts++;
    if (sessionData.wasSuccessful) {
      profile.styleEffectiveness[usedStyle].successes++;
    }
  }

  await profile.save();
};
```

---

## 5. API Endpoints

### 5.1 Chat Endpoints
```
POST   /api/chat/start          → Start new conversation
POST   /api/chat/:sessionId/message  → Send message in session
GET    /api/chat/:sessionId     → Get conversation history
POST   /api/chat/:sessionId/end → End session (triggers summary)
GET    /api/chat/history        → List user's past conversations
```

### 5.2 Profile Endpoints
```
GET    /api/profile             → Get student profile
PATCH  /api/profile/preferences → Update learning preferences
GET    /api/profile/analytics   → Get learning analytics
GET    /api/profile/weak-areas  → Get detailed weak areas
```

### 5.3 Quiz Endpoints
```
POST   /api/quiz/generate       → Generate quiz from weak areas
GET    /api/quiz/:quizId        → Get quiz questions
POST   /api/quiz/:quizId/submit → Submit quiz answers
GET    /api/quiz/history        → Get past quiz results
```

### 5.4 Auth Endpoints
```
POST   /api/auth/register       → Create account
POST   /api/auth/login          → Login (returns JWT)
POST   /api/auth/logout         → Logout
GET    /api/auth/me             → Get current user
```

---

## 6. Frontend Components

### 6.1 Key Components Structure
```
components/
├── chat/
│   ├── ChatWindow.tsx          # Main chat container
│   ├── MessageBubble.tsx       # Individual message (with typing animation)
│   ├── MessageInput.tsx        # Input with send button
│   ├── TypingIndicator.tsx     # "Adapti is thinking..."
│   ├── QuickActions.tsx        # "Explain more", "Give hint", "Show example"
│   ├── SessionSummary.tsx      # End-of-session recap
│   ├── TeachingStyleBadge.tsx  # Shows current pedagogy style
│   └── ContextPanel.tsx        # Shows what AI remembers
│
├── dashboard/
│   ├── ProgressOverview.tsx    # Streak, sessions, mastery %
│   ├── WeakAreasCard.tsx       # Visual weak areas display
│   ├── MasteryChart.tsx        # Radar/progress chart
│   ├── RecentSessions.tsx      # Session history list
│   ├── QuizPrompt.tsx          # "Ready for a quiz on X?"
│   ├── LearningStyleCard.tsx   # Current style + effectiveness
│   ├── StreakCounter.tsx       # Learning streak
│   └── TopicCloud.tsx          # Visual topic map
│
├── quiz/
│   ├── QuizContainer.tsx       # Quiz flow manager
│   ├── QuestionCard.tsx        # Single question display
│   ├── AnswerOptions.tsx       # MCQ options
│   ├── QuizResults.tsx         # Score + explanations
│   ├── QuizProgress.tsx        # Question progress
│   └── ExplanationModal.tsx    # Explains wrong answers
│
├── progress/
│   ├── TopicTimeline.tsx       # Learning journey
│   ├── SkillTree.tsx           # Topic dependencies
│   └── MistakePatterns.tsx     # Common error types
│
├── ui/
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Card.tsx
│   ├── Modal.tsx
│   ├── Avatar.tsx
│   ├── Badge.tsx
│   ├── Tooltip.tsx
│   ├── Skeleton.tsx            # Loading states
│   ├── Toast.tsx               # Notifications
│   └── ProgressRing.tsx        # Circular progress
│
└── layout/
    ├── Navbar.tsx
    ├── Sidebar.tsx
    ├── Footer.tsx
    └── MobileNav.tsx
```

### 6.2 Animation Patterns (Framer Motion)
```typescript
// Typing animation for AI messages
export const messageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.3, ease: "easeOut" }
  },
};

// Stagger children for list animations
export const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  },
};

// Page transitions
export const pageTransition = {
  initial: { opacity: 0, x: -20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 20 },
};
```

---

## 7. Code Quality Standards

### 7.1 TypeScript Interfaces
```typescript
// types/student.ts
export interface WeakArea {
  topic: string;
  severity: 'mild' | 'moderate' | 'severe';
  mistakePatterns: string[];
  occurrenceCount: number;
}

export interface StudentProfile {
  userId: string;
  topicsMastered: TopicMastery[];
  weakAreas: WeakArea[];
  preferredStyle: PedagogyStyle;
  styleEffectiveness: Record<PedagogyStyle, StyleStats>;
  currentMood: StudentMood;
  frustrationCount: number;
}

export type PedagogyStyle = 'step_by_step' | 'analogy_based' | 'visual_hint' | 'auto';
export type StudentMood = 'confident' | 'neutral' | 'frustrated' | 'confused';

// types/chat.ts
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  pedagogyStyle?: PedagogyStyle;
}

export interface Conversation {
  id: string;
  subject: string;
  topic?: string;
  messages: Message[];
  isActive: boolean;
}
```

### 7.2 Error Handling Pattern
```typescript
// lib/api-client.ts
class APIError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string
  ) {
    super(message);
  }
}

export const apiClient = {
  async post<T>(url: string, data: unknown): Promise<T> {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      credentials: 'include',
    });
    
    if (!res.ok) {
      const error = await res.json();
      throw new APIError(res.status, error.message, error.code);
    }
    
    return res.json();
  },
};
```

### 7.3 Custom Hooks Pattern
```typescript
// hooks/useChat.ts
export const useChat = (sessionId: string) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (content: string) => {
    setIsLoading(true);
    setError(null);
    
    // Optimistic update
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);

    try {
      const response = await apiClient.post<{ message: Message }>(
        `/api/chat/${sessionId}/message`,
        { content }
      );
      setMessages(prev => [...prev, response.message]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
      // Remove optimistic message on error
      setMessages(prev => prev.filter(m => m.id !== userMessage.id));
    } finally {
      setIsLoading(false);
    }
  };

  return { messages, isLoading, error, sendMessage };
};
```

---

## 8. Environment Variables

```bash
# .env.example

# === DATABASE ===
MONGODB_URI=mongodb://localhost:27017/adapti-tutor

# === AUTH ===
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# === GEMINI AI ===
GEMINI_API_KEY=your-gemini-api-key

# === APP ===
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000

# === OPTIONAL: RATE LIMITING ===
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

---

## 9. Quick Reference Commands

```bash
# Development
cd client && npm run dev      # Start Next.js frontend
cd server && npm run dev      # Start Express backend (with nodemon)

# Database
mongosh                       # Open MongoDB shell
npm run db:seed               # Seed sample data

# Testing
npm run test                  # Run all tests
npm run test:api              # API tests only

# Production Build
cd client && npm run build
cd server && npm run build
```

---

## 10. Common Pitfalls & Solutions

| Issue | Solution |
|-------|----------|
| Gemini gives direct answers | Strengthen "NEVER give direct answers" in system prompt; add few-shot examples |
| Student profile not updating | Check if `updateStudentProfile()` is called after each session ends |
| Pedagogy style not switching | Verify `styleEffectiveness` has enough data (minimum 3 attempts) |
| Quiz questions too easy/hard | Adjust difficulty selection based on `weakAreas.severity` |
| Chat feels robotic | Add personality markers in system prompt; vary sentence starters |
| Framer Motion janky | Use `layoutId` for shared element transitions; reduce spring stiffness |

---

## 11. Feature Prioritization (Development Phases)

### Must Have (MVP)
- [ ] User authentication (JWT)
- [ ] Basic chat with Gemini integration
- [ ] Student profile with weak areas tracking
- [ ] One pedagogy style (step-by-step)
- [ ] Simple dashboard showing progress

### Should Have
- [ ] All three pedagogy styles with auto-switching
- [ ] Mistake pattern detection
- [ ] Quiz generation from weak areas
- [ ] Session summaries

### Nice to Have
- [ ] Learning streaks & gamification
- [ ] Export progress reports
- [ ] Multi-subject support
- [ ] Voice input/output

---

## 12. AI Assistant Guidelines

When working on this codebase, remember:

1. **Mentor, not chatbot**: Every Gemini prompt must reinforce the Socratic method
2. **State is sacred**: Always persist learning data; the adaptive engine depends on history
3. **Ship-first mindset**: Prefer working features over perfect abstractions
4. **Test the flow**: Before any PR, manually test: signup → chat → see profile update → take quiz
5. **Prompt engineering matters**: System prompts are code; version them, test them, iterate

---

 