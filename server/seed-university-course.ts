/**
 * seed-university-course.ts — Seeds the JavaScript Fundamentals course and its
 * topic DAG into MongoDB. Lesson content is generated lazily on first access.
 * Run: npx ts-node seed-university-course.ts
 */
import dotenv from 'dotenv';
import { resolve } from 'path';
dotenv.config({ path: resolve(__dirname, '../.env') });
dotenv.config();

import mongoose from 'mongoose';
import Course from './src/models/Course';
import Topic from './src/models/Topic';

const COURSE_ID = 'js-fundamentals';

const topics = [
  {
    slug: 'variables',
    title: 'Variables',
    summary: 'Declaring and using let, const, and var to store values.',
    order: 1,
    prerequisites: [],
  },
  {
    slug: 'data-types',
    title: 'Data Types',
    summary: 'Primitives and objects — the building blocks of JavaScript values.',
    order: 2,
    prerequisites: ['variables'],
  },
  {
    slug: 'operators',
    title: 'Operators',
    summary: 'Arithmetic, comparison, logical, and assignment operators.',
    order: 3,
    prerequisites: ['data-types'],
  },
  {
    slug: 'arrays',
    title: 'Arrays',
    summary: 'Ordered, zero-indexed collections that can hold any data type.',
    order: 4,
    prerequisites: ['data-types'],
  },
  {
    slug: 'loops',
    title: 'Loops',
    summary: 'for, while, and for…of — running code multiple times.',
    order: 5,
    prerequisites: ['operators', 'arrays'],
  },
  {
    slug: 'functions',
    title: 'Functions',
    summary: 'Reusable blocks of logic that take input and return output.',
    order: 6,
    prerequisites: ['loops'],
  },
];

(async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI not set');
    process.exit(1);
  }
  await mongoose.connect(uri);
  console.log('✅ Connected to MongoDB\n');

  await Course.deleteOne({ courseId: COURSE_ID });
  await Topic.deleteMany({ courseId: COURSE_ID });
  console.log('🗑️  Cleared old JS Fundamentals data\n');

  await Course.create({
    courseId: COURSE_ID,
    title: 'JavaScript Fundamentals',
    description:
      'The building blocks every engineer needs. From variables to functions — taught by a mentor that adapts to your mind.',
    track: 'university',
    difficulty: 'University',
    estTime: '1h 30m',
    tags: ['JavaScript', 'Programming', 'Fundamentals'],
  });
  console.log('📘 Course seeded: JavaScript Fundamentals');

  for (const t of topics) {
    await Topic.create({
      courseId: COURSE_ID,
      slug: t.slug,
      title: t.title,
      summary: t.summary,
      order: t.order,
      difficulty: 'University',
      estTime: '15m',
      prerequisites: t.prerequisites,
      content: null,
    });
    console.log(`  ↳ Topic: ${t.title} (prereqs: ${t.prerequisites.join(', ') || 'none'})`);
  }

  console.log('\n✅ Done. Lesson content will generate on first access.');
  await mongoose.disconnect();
  process.exit(0);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
