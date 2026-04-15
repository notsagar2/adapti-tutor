'use client';

import React from 'react';
import Link from 'next/link';

const values = [
    {
        icon: 'psychology_alt',
        title: 'Metacognitive',
        description: 'Teaches you how you learn, not just what to memorize.',
    },
    {
        icon: 'forum',
        title: 'Socratic',
        description: 'Guides through questions. Never hands over the answer.',
    },
    {
        icon: 'public',
        title: 'Accessible',
        description: 'Elite tutoring without the elite price tag.',
    },
];

export const LandingMission = () => {
    return (
        <section id="mission" className="relative py-32 px-8 overflow-hidden">
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[32rem] bg-primary-fixed/20 blur-[140px] -z-10" />

            <div className="max-w-4xl mx-auto text-center">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 text-primary-container text-xs font-semibold tracking-widest uppercase border border-primary/10">
                    <span className="material-symbols-outlined text-sm">rocket_launch</span>
                    Our Mission
                </span>
                <h2 className="mt-6 font-headline text-4xl md:text-6xl font-extrabold tracking-tighter text-on-surface leading-[1.05]">
                    Learning <span className="italic font-light bg-clip-text text-transparent bg-luminous-gradient">How to Learn</span>.
                </h2>
                <p className="mt-6 font-body text-lg md:text-xl text-on-surface-variant leading-relaxed max-w-2xl mx-auto">
                    Most tutors teach the subject. Adapti teaches <span className="italic">how you learn</span> — a discipline called <span className="font-semibold text-on-surface">metacognition</span>. By adapting to your unique <span className="font-semibold text-on-surface">Neural Rhythm</span> — the pace and style your mind naturally absorbs ideas — Adapti bridges the gap between expensive private tutoring and lonely self-study.
                </p>
                <p className="mt-5 font-body text-base text-on-surface-variant leading-relaxed max-w-xl mx-auto">
                    Empowering students to <span className="font-semibold text-on-surface">discover</span>, not just recite.
                </p>
                <Link
                    href="/signup"
                    className="inline-block mt-10 bg-luminous-gradient text-white px-10 py-5 rounded-full font-body text-lg font-bold shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all duration-300"
                >
                    Join the Mission
                </Link>
            </div>

            <div className="max-w-5xl mx-auto mt-20 grid md:grid-cols-3 gap-6">
                {values.map((v) => (
                    <div
                        key={v.title}
                        className="bg-white/70 backdrop-blur-sm rounded-3xl p-7 border border-white/80 shadow-[0_20px_50px_-20px_rgba(11,13,20,0.12)] hover:-translate-y-1 transition-transform duration-300"
                    >
                        <div className="w-12 h-12 rounded-2xl bg-luminous-gradient flex items-center justify-center shadow-[0_10px_24px_-8px_rgba(139,126,232,0.6)]">
                            <span className="material-symbols-outlined text-white text-[24px]">{v.icon}</span>
                        </div>
                        <h3 className="mt-5 font-headline text-xl font-bold text-on-surface tracking-tight">
                            {v.title}
                        </h3>
                        <p className="mt-2 text-sm text-on-surface-variant leading-relaxed">
                            {v.description}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
};
