/**
 * seed-demo.ts — Inserts demo data into MongoDB Atlas for Adapti-Tutor.
 * Run: npx ts-node seed-demo.ts
 */
import dotenv from 'dotenv';
import { resolve } from 'path';
dotenv.config({ path: resolve(__dirname, '../.env') });

import mongoose from 'mongoose';
import User from './src/models/User';
import StudentProfile from './src/models/StudentProfile';
import Conversation from './src/models/Conversation';
import Quiz from './src/models/Quiz';

const seed = async () => {
    const uri = process.env.MONGODB_URI;
    if (!uri) { console.error('❌ MONGODB_URI not set'); process.exit(1); }

    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB Atlas\n');

    // ── 1. Clear existing demo data ──
    await User.deleteMany({});
    await StudentProfile.deleteMany({});
    await Conversation.deleteMany({});
    await Quiz.deleteMany({});
    console.log('🗑️  Cleared old data\n');

    // ── 2. Create Users ──
    const users = await User.insertMany([
        {
            email: 'sagar@demo.com',
            passwordHash: '$2a$10$demohashedpassword1234567890abcdefgh',
            name: 'Sagar Sharma',
            role: 'student',
            lastLogin: new Date(),
        },
        {
            email: 'priya@demo.com',
            passwordHash: '$2a$10$demohashedpassword0987654321zyxwvuts',
            name: 'Priya Patel',
            role: 'student',
            lastLogin: new Date(Date.now() - 86400000), // 1 day ago
        },
        {
            email: 'teacher@demo.com',
            passwordHash: '$2a$10$demohashedpasswordteacher123456abcde',
            name: 'Dr. Arjun Mehta',
            role: 'teacher',
            lastLogin: new Date(),
        },
    ]);
    console.log(`👤 Created ${users.length} users`);

    // ── 3. Create Student Profiles ──
    const profiles = await StudentProfile.insertMany([
        {
            userId: users[0]._id, // Sagar
            topicsMastered: [
                { topic: 'Variables & Data Types', masteryLevel: 0.9, lastAssessed: new Date(), evidenceCount: 12 },
                { topic: 'Loops', masteryLevel: 0.75, lastAssessed: new Date(), evidenceCount: 8 },
                { topic: 'Functions', masteryLevel: 0.6, lastAssessed: new Date(), evidenceCount: 5 },
            ],
            weakAreas: [
                {
                    topic: 'Recursion',
                    severity: 'moderate',
                    mistakePatterns: ['Missing base case', 'Stack overflow from infinite recursion'],
                    firstIdentified: new Date(Date.now() - 7 * 86400000),
                    lastSeen: new Date(),
                    occurrenceCount: 4,
                },
                {
                    topic: 'Pointers',
                    severity: 'severe',
                    mistakePatterns: ['Dangling pointer', 'Memory leak'],
                    firstIdentified: new Date(Date.now() - 3 * 86400000),
                    lastSeen: new Date(),
                    occurrenceCount: 6,
                },
            ],
            preferredStyle: 'step_by_step',
            styleEffectiveness: {
                step_by_step: { attempts: 20, successes: 16 },
                analogy_based: { attempts: 8, successes: 5 },
                visual_hint: { attempts: 5, successes: 3 },
            },
            totalSessions: 15,
            totalMessages: 142,
            averageSessionDuration: 25,
            streakDays: 5,
            lastActiveDate: new Date(),
            currentMood: 'confident',
            frustrationCount: 2,
        },
        {
            userId: users[1]._id, // Priya
            topicsMastered: [
                { topic: 'HTML Basics', masteryLevel: 0.95, lastAssessed: new Date(), evidenceCount: 15 },
                { topic: 'CSS Flexbox', masteryLevel: 0.5, lastAssessed: new Date(), evidenceCount: 4 },
            ],
            weakAreas: [
                {
                    topic: 'JavaScript Closures',
                    severity: 'severe',
                    mistakePatterns: ['Confusing scope', 'Not understanding lexical environment'],
                    firstIdentified: new Date(Date.now() - 5 * 86400000),
                    lastSeen: new Date(),
                    occurrenceCount: 7,
                },
            ],
            preferredStyle: 'analogy_based',
            styleEffectiveness: {
                step_by_step: { attempts: 5, successes: 3 },
                analogy_based: { attempts: 12, successes: 10 },
                visual_hint: { attempts: 3, successes: 2 },
            },
            totalSessions: 10,
            totalMessages: 89,
            averageSessionDuration: 18,
            streakDays: 3,
            lastActiveDate: new Date(Date.now() - 86400000),
            currentMood: 'confused',
            frustrationCount: 5,
        },
    ]);
    console.log(`📊 Created ${profiles.length} student profiles`);

    // ── 4. Create Conversations ──
    const conversations = await Conversation.insertMany([
        {
            userId: users[0]._id,
            subject: 'Programming',
            topic: 'Recursion',
            messages: [
                { role: 'user', content: 'I don\'t understand recursion. Can you explain?', timestamp: new Date(Date.now() - 3600000) },
                {
                    role: 'assistant',
                    content: 'Great question! Think of recursion like Russian nesting dolls 🪆. Each doll opens to reveal a smaller one inside, until you reach the tiniest doll — that\'s your **base case**. Let me ask you: what happens if there\'s no smallest doll?',
                    timestamp: new Date(Date.now() - 3500000),
                    pedagogyStyle: 'analogy_based',
                    topicsCovered: ['recursion', 'base case'],
                },
                { role: 'user', content: 'It would keep going forever?', timestamp: new Date(Date.now() - 3400000) },
                {
                    role: 'assistant',
                    content: 'Exactly! 🎯 That\'s called **infinite recursion** — and in programming, it causes a **stack overflow**. So the base case is essential. Can you write a simple function that counts down from 5 to 1 using recursion?',
                    timestamp: new Date(Date.now() - 3300000),
                    pedagogyStyle: 'step_by_step',
                    topicsCovered: ['infinite recursion', 'stack overflow', 'base case'],
                    wasHelpful: true,
                },
            ],
            topicsDiscussed: ['recursion', 'base case', 'stack overflow'],
            mistakesIdentified: [{ topic: 'Recursion', pattern: 'Missing base case', corrected: true }],
            breakthroughs: ['Understood base case concept through analogy'],
            isActive: false,
            startedAt: new Date(Date.now() - 3600000),
            endedAt: new Date(Date.now() - 3000000),
        },
        {
            userId: users[1]._id,
            subject: 'Web Development',
            topic: 'JavaScript Closures',
            messages: [
                { role: 'user', content: 'What is a closure in JavaScript?', timestamp: new Date(Date.now() - 7200000) },
                {
                    role: 'assistant',
                    content: 'Imagine a closure like a **backpack** 🎒. When a function is created, it packs up all the variables from its surrounding scope into a backpack and carries them wherever it goes. Even after the outer function finishes, the inner function still has access to that backpack. Does that make sense so far?',
                    timestamp: new Date(Date.now() - 7100000),
                    pedagogyStyle: 'analogy_based',
                    topicsCovered: ['closures', 'scope', 'lexical environment'],
                },
            ],
            topicsDiscussed: ['closures', 'scope'],
            mistakesIdentified: [],
            breakthroughs: [],
            isActive: true,
            startedAt: new Date(Date.now() - 7200000),
        },
    ]);
    console.log(`💬 Created ${conversations.length} conversations`);

    // ── 5. Create Quizzes ──
    const quizzes = await Quiz.insertMany([
        {
            userId: users[0]._id,
            title: 'Recursion Fundamentals Quiz',
            generatedFrom: 'weak_areas',
            totalQuestions: 3,
            score: 2,
            completedAt: new Date(),
            timeSpent: 420,
            questions: [
                {
                    questionText: 'What is the base case in a recursive function?',
                    questionType: 'mcq',
                    options: [
                        'The first call to the function',
                        'The condition that stops recursion',
                        'The largest input the function handles',
                        'The return type of the function',
                    ],
                    correctAnswer: 'The condition that stops recursion',
                    explanation: 'The base case defines when the recursion should stop, preventing infinite calls.',
                    difficulty: 'easy',
                    targetedWeakArea: 'Recursion',
                    hint: 'Think about what stops the nesting dolls from going on forever.',
                },
                {
                    questionText: 'What happens without a base case?',
                    questionType: 'mcq',
                    options: ['The function returns null', 'Stack overflow error', 'The function runs once', 'Compilation error'],
                    correctAnswer: 'Stack overflow error',
                    explanation: 'Without a base case, the function calls itself infinitely, exhausting the call stack.',
                    difficulty: 'easy',
                    targetedWeakArea: 'Recursion',
                },
                {
                    questionText: 'Recursion can always be replaced by iteration.',
                    questionType: 'true_false',
                    options: ['True', 'False'],
                    correctAnswer: 'True',
                    explanation: 'Any recursive algorithm can be converted to an iterative one using an explicit stack.',
                    difficulty: 'medium',
                    targetedWeakArea: 'Recursion',
                },
            ],
            questionResults: [],
        },
    ]);
    console.log(`📝 Created ${quizzes.length} quizzes`);

    // ── Summary ──
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎉 Demo data seeded successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`   Users:            ${users.length}`);
    console.log(`   Student Profiles: ${profiles.length}`);
    console.log(`   Conversations:    ${conversations.length}`);
    console.log(`   Quizzes:          ${quizzes.length}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB.');
};

seed().catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
});
