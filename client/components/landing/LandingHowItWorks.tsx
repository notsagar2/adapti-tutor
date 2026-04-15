'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { containerVariants, messageVariants } from '@/lib/animations';

const miniSteps = [
    { icon: 'chat_bubble', label: 'Input' },
    { icon: 'psychology', label: 'Adaptive Engine' },
    { icon: 'auto_awesome', label: 'Response' },
];

type SubjectKey = 'dsa' | 'physics';

const subjects: Record<SubjectKey, {
    label: string;
    icon: string;
    question: string;
    moodHint: string;
    socratic: string;
    analogy: string;
}> = {
    dsa: {
        label: 'DSA Problem',
        icon: 'data_object',
        question: 'What is a linked list? I keep confusing it with arrays.',
        moodHint: 'mood (confused) · weak area (pointers) · past style (analogy)',
        socratic: 'Before I explain — imagine a treasure hunt where each clue points to the next location. What would you need at every stop to make sure the hunt never breaks? 🤔',
        analogy: 'Think of a train 🚆 — each car holds cargo AND is linked to the next car. An array is a parking lot (fixed spots). A linked list is that train — cars can be added, removed, reordered any time.',
    },
    physics: {
        label: 'School Physics',
        icon: 'science',
        question: "I don't understand Newton's Third Law. What does \"equal and opposite\" actually mean?",
        moodHint: 'mood (curious) · weak area (forces) · past style (step-by-step)',
        socratic: "Great question! Let's think together — when you push a wall, what do you feel on your hand? Why do you think that happens, even though the wall isn't trying to push you back? 🤔",
        analogy: "Picture yourself on ice skates pushing a friend 🧊. You push them forward — but you also slide backward! The force you gave them is the same force shoving you back. That's Newton's Third Law in action.",
    },
};

export const LandingHowItWorks = () => {
    const [subject, setSubject] = useState<SubjectKey>('dsa');
    const current = subjects[subject];

    return (
        <section id="how-it-works" className="relative py-28 px-8 overflow-hidden">
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[38rem] h-[38rem] bg-primary-fixed/25 rounded-full blur-[120px] -z-10" />

            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-12">
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 text-primary-container text-xs font-semibold tracking-widest uppercase border border-primary/10">
                        <span className="material-symbols-outlined text-sm">graph_3</span>
                        Neural Engine
                    </span>
                    <h2 className="mt-6 font-headline text-4xl md:text-6xl font-extrabold tracking-tighter text-on-surface leading-[1.05]">
                        Not a chatbot. A <span className="italic font-light bg-clip-text text-transparent bg-luminous-gradient">Neural Engine</span>.
                    </h2>
                    <p className="mt-5 font-body text-lg text-on-surface-variant max-w-2xl mx-auto">
                        Adapti analyzes your mistake history, mood, and past breakthroughs to choose *how* to teach you — across engineering and school subjects alike.
                    </p>
                </div>

                {/* Compact 3-step strip */}
                <div className="flex items-center justify-center gap-3 md:gap-5 mb-10 flex-wrap">
                    {miniSteps.map((s, i) => (
                        <React.Fragment key={s.label}>
                            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 border border-primary/10 backdrop-blur-sm shadow-[0_8px_20px_-12px_rgba(11,13,20,0.15)]">
                                <span className="material-symbols-outlined text-primary-container text-[18px]">{s.icon}</span>
                                <span className="text-sm font-semibold text-on-surface">{s.label}</span>
                            </div>
                            {i < miniSteps.length - 1 && (
                                <span className="material-symbols-outlined text-primary-container/40">arrow_forward</span>
                            )}
                        </React.Fragment>
                    ))}
                </div>

                {/* Subject toggle */}
                <div className="flex justify-center mb-6">
                    <div className="inline-flex items-center gap-1 p-1.5 rounded-full bg-white/80 backdrop-blur-sm border border-primary/10 shadow-[0_8px_20px_-12px_rgba(11,13,20,0.15)]">
                        {(Object.keys(subjects) as SubjectKey[]).map((key) => {
                            const s = subjects[key];
                            const active = subject === key;
                            return (
                                <button
                                    key={key}
                                    onClick={() => setSubject(key)}
                                    className={`relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${active
                                            ? 'bg-luminous-gradient text-white shadow-[0_10px_24px_-8px_rgba(139,126,232,0.7)]'
                                            : 'text-on-surface-variant hover:text-on-surface'
                                        }`}
                                >
                                    <span className="material-symbols-outlined text-[18px]">{s.icon}</span>
                                    {s.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Split-view demo card */}
                <div className="relative bg-white/70 backdrop-blur-sm rounded-[2rem] border border-white/80 shadow-[0_30px_80px_-20px_rgba(11,13,20,0.15)] p-6 md:p-10">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={subject}
                            initial="hidden"
                            animate="visible"
                            exit={{ opacity: 0, y: -10 }}
                            variants={containerVariants}
                            className="grid md:grid-cols-2 gap-8"
                        >
                            {/* Left: student question */}
                            <motion.div variants={messageVariants} className="flex flex-col justify-center">
                                <div className="text-[10px] font-semibold text-primary-container uppercase tracking-widest mb-3">
                                    Student Asks
                                </div>
                                <div className="bg-surface-container-low rounded-2xl p-6 border border-outline-variant">
                                    <div className="flex items-start gap-3">
                                        <div className="w-9 h-9 rounded-full bg-tertiary-fixed/40 flex items-center justify-center shrink-0">
                                            <span className="material-symbols-outlined text-on-surface text-[20px]">person</span>
                                        </div>
                                        <p className="font-body text-on-surface leading-relaxed">
                                            &ldquo;{current.question}&rdquo;
                                        </p>
                                    </div>
                                </div>
                                <p className="mt-5 text-xs text-on-surface-variant leading-relaxed">
                                    The engine checks: <span className="font-semibold text-primary-container">{current.moodHint}</span> — then picks a rhythm.
                                </p>
                            </motion.div>

                            {/* Right: two responses stacked */}
                            <div className="flex flex-col gap-4">
                                <motion.div
                                    variants={messageVariants}
                                    className="rounded-2xl p-5 border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-transparent"
                                >
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="px-2.5 py-0.5 rounded-full bg-luminous-gradient text-white text-[10px] font-bold tracking-widest uppercase">Socratic</span>
                                        <span className="text-xs text-on-surface-variant">when the student needs to *think*</span>
                                    </div>
                                    <p className="text-sm text-on-surface leading-relaxed">
                                        &ldquo;{current.socratic}&rdquo;
                                    </p>
                                </motion.div>

                                <motion.div
                                    variants={messageVariants}
                                    className="rounded-2xl p-5 border-2 border-emerald-400/40 bg-gradient-to-br from-emerald-500/5 to-transparent"
                                >
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold tracking-widest uppercase">Analogy</span>
                                        <span className="text-xs text-on-surface-variant">when the student needs a *picture*</span>
                                    </div>
                                    <p className="text-sm text-on-surface leading-relaxed">
                                        &ldquo;{current.analogy}&rdquo;
                                    </p>
                                </motion.div>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    <div className="mt-8 pt-6 border-t border-outline-variant text-center">
                        <p className="text-sm text-on-surface-variant">
                            <span className="font-semibold text-on-surface">One engine. Every subject.</span> Toggle above to watch it adapt from DSA to school physics.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};
