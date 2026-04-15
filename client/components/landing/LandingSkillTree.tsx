'use client';

import React from 'react';
import { motion } from 'framer-motion';

type NodeState = 'mastered' | 'in_progress' | 'locked';

type SkillNode = {
    id: string;
    title: string;
    state: NodeState;
    x: number; // percent
    y: number; // percent
};

type Edge = { from: string; to: string };

const nodes: SkillNode[] = [
    { id: 'variables', title: 'Variables',   state: 'mastered',    x: 12, y: 50 },
    { id: 'loops',     title: 'Loops',       state: 'mastered',    x: 30, y: 28 },
    { id: 'arrays',    title: 'Arrays',      state: 'mastered',    x: 30, y: 72 },
    { id: 'functions', title: 'Functions',   state: 'in_progress', x: 52, y: 28 },
    { id: 'strings',   title: 'Strings',     state: 'mastered',    x: 52, y: 72 },
    { id: 'pointers',  title: 'Pointers',    state: 'locked',      x: 74, y: 50 },
    { id: 'recursion', title: 'Recursion',   state: 'locked',      x: 88, y: 22 },
    { id: 'linked',    title: 'Linked Lists',state: 'locked',      x: 88, y: 78 },
];

const edges: Edge[] = [
    { from: 'variables', to: 'loops' },
    { from: 'variables', to: 'arrays' },
    { from: 'loops',     to: 'functions' },
    { from: 'arrays',    to: 'strings' },
    { from: 'functions', to: 'pointers' },
    { from: 'strings',   to: 'pointers' },
    { from: 'pointers',  to: 'recursion' },
    { from: 'pointers',  to: 'linked' },
];

const nodeById = (id: string) => nodes.find((n) => n.id === id)!;

const stateStyles: Record<NodeState, { ring: string; bg: string; text: string; icon: string; label: string; labelBg: string }> = {
    mastered: {
        ring: 'ring-emerald-200',
        bg: 'bg-gradient-to-br from-emerald-400 to-emerald-600',
        text: 'text-white',
        icon: 'check',
        label: 'Mastered',
        labelBg: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20',
    },
    in_progress: {
        ring: 'ring-primary/30',
        bg: 'bg-luminous-gradient',
        text: 'text-white',
        icon: 'pending',
        label: 'In Progress',
        labelBg: 'bg-primary/10 text-primary-container border-primary/20',
    },
    locked: {
        ring: 'ring-slate-200',
        bg: 'bg-slate-200',
        text: 'text-slate-400',
        icon: 'lock',
        label: 'Locked',
        labelBg: 'bg-slate-500/10 text-slate-500 border-slate-300',
    },
};

const stats = [
    { label: 'Topics Mastered', value: '4', color: 'text-emerald-600' },
    { label: 'In Progress',     value: '1', color: 'text-primary-container' },
    { label: 'Weak Areas',      value: '2', color: 'text-rose-500' },
];

export const LandingSkillTree = () => {
    return (
        <section id="skill-tree" className="relative py-32 px-8 bg-primary-fixed/50 overflow-hidden">
            <div className="absolute top-20 right-[10%] w-72 h-72 bg-white/60 rounded-full blur-[90px]" />
            <div className="absolute bottom-20 left-[15%] w-80 h-80 bg-primary-fixed-dim/40 rounded-full blur-[120px]" />

            <div className="relative max-w-7xl mx-auto">
                {/* Header */}
                <div className="grid md:grid-cols-2 gap-12 items-end mb-16">
                    <div>
                        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/70 text-primary-container text-xs font-semibold tracking-widest uppercase border border-primary/10 backdrop-blur-sm">
                            <span className="material-symbols-outlined text-sm">account_tree</span>
                            Learning Path
                        </span>
                        <h2 className="mt-6 font-headline text-5xl md:text-7xl font-extrabold tracking-tighter text-on-surface leading-[1.02]">
                            Your Progress,
                            <br />
                            <span className="italic font-light">Visualized</span>
                        </h2>
                    </div>
                    <p className="font-body text-lg text-on-surface-variant leading-relaxed max-w-md md:justify-self-end">
                        Every chat and quiz updates this map in real-time. No more one-time answers — every session is a step toward mastery.
                    </p>
                </div>

                {/* Skill tree canvas */}
                <div className="relative w-full rounded-[2.5rem] bg-white/60 backdrop-blur-sm border border-white/80 shadow-[0_30px_80px_-20px_rgba(11,13,20,0.12)] p-6 md:p-10">
                    <div className="relative w-full aspect-[16/9]">
                        {/* Edges */}
                        <svg
                            className="absolute inset-0 w-full h-full"
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            fill="none"
                            aria-hidden="true"
                        >
                            {edges.map((e, i) => {
                                const a = nodeById(e.from);
                                const b = nodeById(e.to);
                                const bothDone = a.state === 'mastered' && b.state !== 'locked';
                                const isLocked = b.state === 'locked';
                                const stroke = bothDone ? '#10b981' : isLocked ? '#cbd5e1' : '#8b7ee8';
                                return (
                                    <line
                                        key={i}
                                        x1={a.x}
                                        y1={a.y}
                                        x2={b.x}
                                        y2={b.y}
                                        stroke={stroke}
                                        strokeWidth="0.3"
                                        strokeDasharray={isLocked ? '0.8 1.2' : undefined}
                                        strokeLinecap="round"
                                        vectorEffect="non-scaling-stroke"
                                        opacity={isLocked ? 0.5 : 0.7}
                                    />
                                );
                            })}
                        </svg>

                        {/* Nodes */}
                        {nodes.map((n, i) => {
                            const s = stateStyles[n.state];
                            return (
                                <motion.div
                                    key={n.id}
                                    initial={{ opacity: 0, scale: 0.6 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.08, duration: 0.4, ease: 'easeOut' }}
                                    className="absolute -translate-x-1/2 -translate-y-1/2 group"
                                    style={{ left: `${n.x}%`, top: `${n.y}%` }}
                                >
                                    <div className="flex flex-col items-center gap-2">
                                        <div
                                            className={`relative w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center ring-4 ${s.ring} ${s.bg} shadow-[0_12px_30px_-8px_rgba(11,13,20,0.25)] transition-transform duration-300 group-hover:scale-110`}
                                        >
                                            {n.state === 'in_progress' && (
                                                <span className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
                                            )}
                                            <span className={`relative material-symbols-outlined ${s.text} text-[22px]`}>{s.icon}</span>
                                        </div>
                                        <div className="text-center whitespace-nowrap">
                                            <div className="font-headline text-xs md:text-sm font-bold text-on-surface tracking-tight">
                                                {n.title}
                                            </div>
                                            <div className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider border ${s.labelBg}`}>
                                                {s.label}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}

                        {/* Weak area callout — anchored near Pointers node */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.9, duration: 0.5 }}
                            className="hidden md:block absolute w-60 bg-white/95 backdrop-blur-xl rounded-2xl p-4 border border-rose-200 shadow-[0_20px_50px_-20px_rgba(244,63,94,0.4)]"
                            style={{ left: '74%', top: '50%', transform: 'translate(20px, -120%)' }}
                        >
                            <div className="flex items-center gap-2 mb-2">
                                <span className="material-symbols-outlined text-rose-500 text-[18px]">warning</span>
                                <span className="text-[10px] font-bold uppercase tracking-widest text-rose-500">Weak Area Detected</span>
                            </div>
                            <p className="text-xs text-on-surface leading-relaxed">
                                <span className="font-semibold">Pointers</span> → Logic Error
                                <span className="block text-on-surface-variant mt-1">3 occurrences. Next quiz will target this.</span>
                            </p>
                        </motion.div>
                    </div>
                </div>

                {/* Stat cards */}
                <div className="mt-10 grid grid-cols-3 gap-4 md:gap-6 max-w-3xl mx-auto">
                    {stats.map((stat) => (
                        <div
                            key={stat.label}
                            className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-white/80 text-center shadow-[0_8px_24px_-12px_rgba(11,13,20,0.1)]"
                        >
                            <div className={`font-headline text-3xl md:text-4xl font-extrabold ${stat.color}`}>{stat.value}</div>
                            <div className="text-[10px] md:text-xs font-semibold uppercase tracking-widest text-on-surface-variant mt-1">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
