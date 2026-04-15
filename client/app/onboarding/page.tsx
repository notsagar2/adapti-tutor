'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useStudentStore, type ProficiencyLevel, type Tier, type PedagogyStyle } from '@/store/useStudentStore';
import { COURSES, type CourseKey } from '@/lib/courseData';
import { apiClient } from '@/lib/api-client';

const STEPS = ['Tier', 'Course', 'Level', 'Style'] as const;

export default function OnboardingPage() {
  const router = useRouter();
  const { isAuthed, completeOnboarding, tickStreak } = useStudentStore();
  const [step, setStep] = useState(0);
  const [tier, setTier] = useState<Tier | null>(null);
  const [courseKey, setCourseKey] = useState<CourseKey | null>(null);
  const [level, setLevel] = useState<ProficiencyLevel | null>(null);
  const [style, setStyle] = useState<PedagogyStyle | 'auto'>('auto');

  useEffect(() => {
    if (!isAuthed) router.replace('/login');
  }, [isAuthed, router]);

  const canNext =
    (step === 0 && !!tier) ||
    (step === 1 && !!courseKey) ||
    (step === 2 && !!level) ||
    step === 3;

  const next = () => {
    if (!canNext) return;
    if (step < 3) setStep(step + 1);
    else finish();
  };
  const back = () => step > 0 && setStep(step - 1);

  const finish = async () => {
    if (!tier || !courseKey || !level) return;
    // 1. Update the local UI cache
    completeOnboarding({ tier, courseKey, level, preferredStyle: style });
    tickStreak();
    // 2. Persist the static tag + style to MongoDB so every future Gemini
    //    prompt + adaptive engine decision sees the real proficiency level.
    try {
      await apiClient.patch('/profile/preferences', {
        proficiencyLevel: level,
        preferredStyle: style,
        courseKey,
        tier,
      });
    } catch {
      // Non-fatal: local state is set, user can re-save from /settings later.
    }
    router.push('/dashboard');
  };

  const filteredCourses = tier ? COURSES.filter((c) => c.tier === tier) : COURSES;

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-secondary-container/20 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-4xl bg-white/70 backdrop-blur-3xl rounded-[2rem] border border-white/40 shadow-2xl shadow-on-surface/5 p-10 md:p-12 relative z-10"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="text-xs uppercase tracking-widest text-on-surface-variant">
            Step {step + 1} of {STEPS.length}
          </div>
          <div className="flex-1 h-1 bg-surface-container-highest rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-luminous-gradient"
              initial={false}
              animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            {step === 0 && <TierStep tier={tier} setTier={setTier} />}
            {step === 1 && <CourseStep courses={filteredCourses} courseKey={courseKey} setCourseKey={setCourseKey} />}
            {step === 2 && <LevelStep level={level} setLevel={setLevel} />}
            {step === 3 && <StyleStep style={style} setStyle={setStyle} />}
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between border-t border-surface-container-high mt-10 pt-6">
          <button
            onClick={back}
            disabled={step === 0}
            className="text-on-surface-variant font-body font-semibold hover:text-on-surface transition disabled:opacity-30"
          >
            ← Back
          </button>
          <button
            onClick={next}
            disabled={!canNext}
            className="bg-luminous-gradient text-white px-10 py-3.5 rounded-full font-body font-bold shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:hover:scale-100"
          >
            {step === STEPS.length - 1 ? 'Enter my sanctuary →' : 'Continue →'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function TierStep({ tier, setTier }: { tier: Tier | null; setTier: (t: Tier) => void }) {
  const options: { id: Tier; title: string; desc: string; icon: string }[] = [
    { id: 'school', title: 'School (Class 1–12)', desc: 'From foundations to boards — aligned with NCERT and state syllabi.', icon: '🎒' },
    { id: 'college', title: 'College / University', desc: 'Undergrad, postgrad, or professional tracks.', icon: '🎓' },
  ];
  return (
    <div>
      <h2 className="font-headline text-3xl md:text-4xl font-extrabold text-on-surface mb-2">Where are you studying?</h2>
      <p className="text-on-surface-variant mb-8">Pick the tier closest to your current level.</p>
      <div className="grid md:grid-cols-2 gap-5">
        {options.map((o) => (
          <button
            key={o.id}
            onClick={() => setTier(o.id)}
            className={`text-left p-6 rounded-[2rem] border-2 transition-all ${
              tier === o.id
                ? 'border-primary bg-white shadow-xl shadow-primary/10 -translate-y-1'
                : 'border-outline-variant bg-surface-container-low hover:border-primary/40'
            }`}
          >
            <div className="text-4xl mb-3">{o.icon}</div>
            <div className="font-headline text-xl font-bold text-on-surface">{o.title}</div>
            <div className="text-sm text-on-surface-variant mt-2">{o.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function CourseStep({
  courses,
  courseKey,
  setCourseKey,
}: {
  courses: typeof COURSES;
  courseKey: CourseKey | null;
  setCourseKey: (k: CourseKey) => void;
}) {
  return (
    <div>
      <h2 className="font-headline text-3xl md:text-4xl font-extrabold text-on-surface mb-2">Which course?</h2>
      <p className="text-on-surface-variant mb-8">Adapti will build your personal skill tree around this.</p>
      <div className="grid md:grid-cols-2 gap-4">
        {courses.map((c) => (
          <button
            key={c.key}
            onClick={() => setCourseKey(c.key)}
            className={`text-left p-5 rounded-[1.5rem] border-2 transition-all ${
              courseKey === c.key
                ? 'border-primary bg-white shadow-lg'
                : 'border-outline-variant bg-surface-container-low hover:border-primary/40'
            }`}
          >
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{c.emoji}</span>
              <div className="font-headline font-bold text-on-surface">{c.title}</div>
            </div>
            <div className="text-sm text-on-surface-variant">{c.tagline}</div>
            <div className="text-xs text-on-surface-variant/70 mt-2">{c.topics.length} core topics</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function LevelStep({
  level,
  setLevel,
}: {
  level: ProficiencyLevel | null;
  setLevel: (l: ProficiencyLevel) => void;
}) {
  const options: { id: ProficiencyLevel; title: string; desc: string; icon: string }[] = [
    { id: 'beginner', title: 'Beginner', desc: 'Starting from scratch, eager to learn core concepts.', icon: '🌱' },
    { id: 'intermediate', title: 'Intermediate', desc: 'Comfortable with basics, looking for deeper understanding.', icon: '🌿' },
    { id: 'advanced', title: 'Advanced', desc: 'Strong foundation, chasing mastery and expert nuance.', icon: '🌳' },
  ];
  return (
    <div>
      <h2 className="font-headline text-3xl md:text-4xl font-extrabold text-on-surface mb-2">Where do you stand?</h2>
      <p className="text-on-surface-variant mb-8">So Adapti knows how steep to make the first climb.</p>
      <div className="grid md:grid-cols-3 gap-5">
        {options.map((o) => (
          <button
            key={o.id}
            onClick={() => setLevel(o.id)}
            className={`text-center p-6 rounded-[2rem] border-2 transition-all ${
              level === o.id
                ? 'border-primary bg-white shadow-xl shadow-primary/10 -translate-y-1'
                : 'border-outline-variant bg-surface-container-low hover:border-primary/40'
            }`}
          >
            <div className="text-4xl mb-3">{o.icon}</div>
            <div className="font-headline text-lg font-bold text-on-surface">{o.title}</div>
            <div className="text-sm text-on-surface-variant mt-2">{o.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function StyleStep({
  style,
  setStyle,
}: {
  style: PedagogyStyle | 'auto';
  setStyle: (s: PedagogyStyle | 'auto') => void;
}) {
  const options: { id: PedagogyStyle | 'auto'; title: string; desc: string; icon: string }[] = [
    { id: 'auto', title: 'Let Adapti decide', desc: 'Automatically switches styles based on how you respond.', icon: '✨' },
    { id: 'step_by_step', title: 'Step-by-step', desc: 'Micro-steps with checkpoints. Nothing skipped.', icon: '🪜' },
    { id: 'analogy_based', title: 'Analogies', desc: 'Real-world comparisons before formal definitions.', icon: '🪞' },
    { id: 'visual_hint', title: 'Visual hints', desc: 'Diagrams, spatial reasoning, mental pictures.', icon: '🖼️' },
  ];
  return (
    <div>
      <h2 className="font-headline text-3xl md:text-4xl font-extrabold text-on-surface mb-2">How do you learn best?</h2>
      <p className="text-on-surface-variant mb-8">You can change this anytime. Pick what feels right today.</p>
      <div className="grid md:grid-cols-2 gap-4">
        {options.map((o) => (
          <button
            key={o.id}
            onClick={() => setStyle(o.id)}
            className={`text-left p-5 rounded-[1.5rem] border-2 transition-all ${
              style === o.id
                ? 'border-primary bg-white shadow-lg'
                : 'border-outline-variant bg-surface-container-low hover:border-primary/40'
            }`}
          >
            <div className="flex items-center gap-3 mb-1">
              <span className="text-2xl">{o.icon}</span>
              <div className="font-headline font-bold text-on-surface">{o.title}</div>
            </div>
            <div className="text-sm text-on-surface-variant">{o.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
