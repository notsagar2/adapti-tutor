'use client';

import React from 'react';
import Link from 'next/link';

const universityFeatures = [
    { icon: 'terminal', label: 'Coding Arena' },
    { icon: 'cloud', label: 'Cloud Computing' },
    { icon: 'hub', label: 'System Design' },
    { icon: 'data_object', label: 'Data Structures' },
];

const schoolFeatures = [
    { icon: 'functions', label: 'Algebra & Calculus' },
    { icon: 'science', label: 'Physics' },
    { icon: 'extension', label: 'Logic Foundations' },
];

export const LandingAudienceBridge = () => {
    return (
        <section id="audience" className="relative py-28 px-8 overflow-hidden">
            {/* Subtle circuit-pattern background */}
            <svg
                className="absolute inset-0 w-full h-full opacity-[0.05] pointer-events-none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <defs>
                    <pattern id="circuit" width="60" height="60" patternUnits="userSpaceOnUse">
                        <path d="M10 10 L50 10 L50 30 L30 30 L30 50 L10 50 Z" fill="none" stroke="currentColor" strokeWidth="1" />
                        <circle cx="10" cy="10" r="2" fill="currentColor" />
                        <circle cx="50" cy="30" r="2" fill="currentColor" />
                        <circle cx="30" cy="50" r="2" fill="currentColor" />
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#circuit)" className="text-on-surface" />
            </svg>

            <div className="absolute top-10 left-1/4 w-[28rem] h-[28rem] bg-primary-fixed/20 rounded-full blur-[120px] -z-10" />

            <div className="relative max-w-7xl mx-auto">
                <div className="text-center mb-14">
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 text-primary-container text-xs font-semibold tracking-widest uppercase border border-primary/10">
                        <span className="material-symbols-outlined text-sm">fork_right</span>
                        Two Paths. One Mentor.
                    </span>
                    <h2 className="mt-6 font-headline text-4xl md:text-6xl font-extrabold tracking-tighter text-on-surface leading-[1.05]">
                        Who is Adapti <span className="italic font-light bg-clip-text text-transparent bg-luminous-gradient">built for</span>?
                    </h2>
                    <p className="mt-5 font-body text-lg text-on-surface-variant max-w-2xl mx-auto">
                        Engineered for university mastery. Gentle enough for a 10th grader. Pick your path — Adapti grows with you.
                    </p>
                </div>

                <div className="grid md:grid-cols-5 gap-6">
                    {/* University card — 3 cols (60%) */}
                    <div className="md:col-span-3 relative bg-gradient-to-br from-[#0f1020] to-[#1a1b2e] rounded-[2rem] p-8 md:p-10 border border-white/10 shadow-[0_40px_90px_-30px_rgba(11,13,20,0.6)] overflow-hidden">
                        {/* Primary badge */}
                        <div className="absolute top-6 right-6 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-bold uppercase tracking-widest border border-emerald-500/30">
                            Primary Focus
                        </div>

                        {/* Background glow */}
                        <div className="absolute -top-20 -right-20 w-80 h-80 bg-primary/30 rounded-full blur-[120px]" />

                        <div className="relative">
                            <div className="w-14 h-14 rounded-2xl bg-luminous-gradient flex items-center justify-center shadow-[0_12px_30px_-8px_rgba(139,126,232,0.8)]">
                                <span className="material-symbols-outlined text-white text-[28px]">engineering</span>
                            </div>
                            <div className="mt-5 text-[10px] font-bold uppercase tracking-widest text-primary-fixed/80">University</div>
                            <h3 className="mt-1 font-headline text-3xl md:text-4xl font-extrabold text-white tracking-tighter">
                                B.Tech Focus
                            </h3>
                            <p className="mt-3 text-base text-white/70 leading-relaxed max-w-md">
                                Industry-ready mastery. From DSA to system design, Adapti mentors you through the stack real engineers ship.
                            </p>

                            <div className="mt-6 flex flex-wrap gap-2">
                                {universityFeatures.map((f) => (
                                    <span
                                        key={f.label}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-white/90"
                                    >
                                        <span className="material-symbols-outlined text-[14px] text-emerald-300">{f.icon}</span>
                                        {f.label}
                                    </span>
                                ))}
                            </div>

                            <div className="mt-8 flex items-center gap-3">
                                <Link
                                    href="/signup"
                                    className="bg-luminous-gradient text-white px-7 py-3.5 rounded-full font-body text-sm font-bold shadow-[0_15px_40px_-10px_rgba(139,126,232,0.8)] hover:scale-105 active:scale-95 transition-all duration-300"
                                >
                                    Start Engineering Journey
                                </Link>
                                <span className="text-xs text-white/50 font-semibold">Industry-ready mastery →</span>
                            </div>
                        </div>
                    </div>

                    {/* School card — 2 cols (40%) */}
                    <div className="md:col-span-2 relative bg-white/80 backdrop-blur-sm rounded-[2rem] p-8 border border-white/80 shadow-[0_30px_70px_-25px_rgba(11,13,20,0.15)]">
                        <div className="w-12 h-12 rounded-2xl bg-tertiary-fixed/60 flex items-center justify-center">
                            <span className="material-symbols-outlined text-on-surface text-[24px]">school</span>
                        </div>
                        <div className="mt-5 text-[10px] font-bold uppercase tracking-widest text-primary-container">School</div>
                        <h3 className="mt-1 font-headline text-2xl md:text-3xl font-extrabold text-on-surface tracking-tighter">
                            K-12 STEM
                        </h3>
                        <p className="mt-3 text-sm text-on-surface-variant leading-relaxed">
                            Conceptual clarity & exam prep. Patient analogies that make hard ideas click.
                        </p>

                        <div className="mt-5 space-y-2">
                            {schoolFeatures.map((f) => (
                                <div key={f.label} className="flex items-center gap-2 text-sm text-on-surface">
                                    <span className="material-symbols-outlined text-[18px] text-primary-container">{f.icon}</span>
                                    <span className="font-medium">{f.label}</span>
                                </div>
                            ))}
                        </div>

                        <Link
                            href="/signup"
                            className="mt-7 inline-flex items-center gap-1 text-sm font-bold text-primary-container hover:gap-2 transition-all"
                        >
                            Explore School Path
                            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
};
