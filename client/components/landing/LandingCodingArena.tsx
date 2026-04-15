'use client';

import React from 'react';
import { motion } from 'framer-motion';

const codeLines: { num: number; content: React.ReactNode }[] = [
    { num: 1, content: (<><span className="text-purple-400">function</span> <span className="text-sky-300">twoSum</span>(<span className="text-orange-300">nums</span>, <span className="text-orange-300">target</span>) {'{'}</>) },
    { num: 2, content: (<>{'  '}<span className="text-purple-400">const</span> <span className="text-sky-300">seen</span> = <span className="text-purple-400">new</span> <span className="text-emerald-300">Map</span>();</>) },
    { num: 3, content: (<>{'  '}<span className="text-purple-400">for</span> (<span className="text-purple-400">let</span> i = <span className="text-amber-300">0</span>; i {'<='} nums.length; i++) {'{'}</>) },
    { num: 4, content: (<>{'    '}<span className="text-purple-400">const</span> diff = target - nums[i];</>) },
    { num: 5, content: (<>{'    '}<span className="text-purple-400">if</span> (seen.<span className="text-sky-300">has</span>(diff)) {'{'}</>) },
    { num: 6, content: (<>{'      '}<span className="text-purple-400">return</span> [seen.<span className="text-sky-300">get</span>(diff), i];</>) },
    { num: 7, content: (<>{'    '}{'}'}</>) },
    { num: 8, content: (<>{'    '}seen.<span className="text-sky-300">set</span>(nums[i], i);</>) },
    { num: 9, content: (<>{'  '}{'}'}</>) },
    { num: 10, content: (<>{'}'}</>) },
];

export const LandingCodingArena = () => {
    return (
        <section id="coding-arena" className="relative py-28 px-8 overflow-hidden">
            <div className="absolute top-10 right-1/4 w-[28rem] h-[28rem] bg-tertiary-fixed/20 rounded-full blur-[120px] -z-10" />

            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-14">
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-700 text-xs font-semibold tracking-widest uppercase border border-emerald-500/20">
                        <span className="material-symbols-outlined text-sm">terminal</span>
                        The Arena · B.Tech Focus
                    </span>
                    <h2 className="mt-6 font-headline text-4xl md:text-6xl font-extrabold tracking-tighter text-on-surface leading-[1.05]">
                        The Ultimate <span className="italic font-light bg-clip-text text-transparent bg-luminous-gradient">Engineering Sandbox</span>.
                    </h2>
                    <p className="mt-5 font-body text-lg text-on-surface-variant max-w-2xl mx-auto">
                        Code with a mentor, not a copier. Adapti checks your logic and efficiency in real-time — without ever giving away the solution.
                    </p>
                </div>

                <div className="grid md:grid-cols-5 gap-6 items-stretch">
                    {/* Problem statement panel */}
                    <div className="md:col-span-2 bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/80 shadow-[0_20px_50px_-20px_rgba(11,13,20,0.12)]">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 text-[10px] font-bold tracking-widest uppercase border border-emerald-500/20">Easy</span>
                            <span className="text-[10px] font-semibold uppercase tracking-widest text-on-surface-variant">Problem #1</span>
                        </div>
                        <h3 className="font-headline text-xl font-bold text-on-surface tracking-tight">Two Sum</h3>
                        <p className="mt-3 text-sm text-on-surface-variant leading-relaxed">
                            Given an array of integers <span className="font-mono text-primary-container">nums</span> and an integer <span className="font-mono text-primary-container">target</span>, return the indices of the two numbers that add up to target.
                        </p>
                        <div className="mt-5 rounded-xl bg-surface-container-low border border-outline-variant p-4 font-mono text-xs text-on-surface">
                            <div className="text-on-surface-variant">Example:</div>
                            <div className="mt-1">Input: nums = [2, 7, 11, 15], target = 9</div>
                            <div>Output: [0, 1]</div>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                            {['Array', 'Hash Map', 'O(n)'].map((t) => (
                                <span key={t} className="px-2.5 py-1 rounded-full bg-primary/5 text-primary-container text-[10px] font-semibold uppercase tracking-widest border border-primary/10">{t}</span>
                            ))}
                        </div>
                    </div>

                    {/* Editor + toast */}
                    <div className="md:col-span-3 relative">
                        <div className="relative rounded-2xl overflow-hidden shadow-[0_40px_90px_-30px_rgba(11,13,20,0.5)] bg-[#0f1020] border border-white/10 h-full">
                            <div className="flex items-center gap-2 px-4 py-3 bg-[#1a1b2e] border-b border-white/5">
                                <span className="w-3 h-3 rounded-full bg-red-400/80" />
                                <span className="w-3 h-3 rounded-full bg-yellow-400/80" />
                                <span className="w-3 h-3 rounded-full bg-green-400/80" />
                                <span className="ml-3 text-xs text-white/40 font-mono">twoSum.js</span>
                            </div>
                            <pre className="p-5 text-[13px] leading-relaxed font-mono text-slate-200 overflow-x-auto">
                                {codeLines.map((line) => (
                                    <div key={line.num} className={`flex gap-4 ${line.num === 3 ? 'bg-rose-500/10 -mx-5 px-5' : ''}`}>
                                        <span className="text-white/20 select-none w-6 text-right">{line.num}</span>
                                        <span>{line.content}</span>
                                    </div>
                                ))}
                            </pre>

                            {/* Socratic toast — bottom-right */}
                            <motion.div
                                initial={{ opacity: 0, x: 20, y: 20 }}
                                whileInView={{ opacity: 1, x: 0, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.4, duration: 0.5, ease: 'easeOut' }}
                                className="absolute bottom-4 right-4 w-[260px] bg-white/95 backdrop-blur-xl rounded-2xl p-4 border border-primary/10 shadow-[0_30px_60px_-20px_rgba(139,126,232,0.5)]"
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-7 h-7 rounded-full bg-luminous-gradient flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(139,126,232,0.6)]">
                                        <span className="material-symbols-outlined text-white text-[16px]">auto_awesome</span>
                                    </div>
                                    <div>
                                        <div className="font-headline text-xs font-bold text-on-surface leading-none">Adapti</div>
                                        <div className="text-[9px] text-on-surface-variant uppercase tracking-widest mt-0.5">Socratic Hint</div>
                                    </div>
                                </div>
                                <p className="text-xs text-on-surface leading-relaxed">
                                    I see you&apos;re using a <span className="font-mono text-primary-container">for</span>-loop — have you considered the termination condition to avoid an infinite loop? 🤔
                                </p>
                            </motion.div>
                        </div>
                    </div>
                </div>

                {/* School nod */}
                <div className="mt-10 flex justify-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 border border-outline-variant text-xs font-medium text-on-surface-variant backdrop-blur-sm">
                        <span className="material-symbols-outlined text-[16px] text-primary-container">school</span>
                        Also supports <span className="font-semibold text-on-surface">block-based logic</span> and <span className="font-semibold text-on-surface">Python</span> for younger learners.
                    </div>
                </div>
            </div>
        </section>
    );
};
