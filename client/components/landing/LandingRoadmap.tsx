'use client';

import React from 'react';

type Node = {
  step: number;
  title: string;
  subtitle: string;
  x: number; // percentage across the canvas
  y: number; // percentage down the canvas
};

// The learning journey inside Adapti Tutor.
// Positions are hand-tuned so the dashed path zig-zags organically like the reference.
const nodes: Node[] = [
  { step: 1, title: 'Sign Up & Onboard',     subtitle: 'Tell us your tier, course and preferred style',          x: 12, y: 78 },
  { step: 2, title: 'Diagnostic Chat',       subtitle: 'Adapti probes what you know through Socratic questions', x: 30, y: 55 },
  { step: 3, title: 'First Mentor Session',  subtitle: 'Step-by-step, analogy or visual — the engine picks',     x: 48, y: 72 },
  { step: 4, title: 'Track Weak Areas',      subtitle: 'Every mistake becomes a future learning target',         x: 64, y: 42 },
  { step: 5, title: 'Adaptive Quizzes',      subtitle: 'Generated from your weak areas, not a generic bank',     x: 80, y: 58 },
  { step: 6, title: 'Mastery & Progress',    subtitle: 'Watch your skill tree unlock topic by topic',            x: 92, y: 18 },
];

const pathD = (() => {
  const pts = nodes.map((n) => `${n.x},${n.y}`);
  return `M ${pts[0]} ` + pts.slice(1).map((p, i) => {
    const prev = nodes[i];
    const curr = nodes[i + 1];
    const cx1 = (prev.x + curr.x) / 2;
    return `C ${cx1},${prev.y} ${cx1},${curr.y} ${curr.x},${curr.y}`;
  }).join(' ');
})();

export const LandingRoadmap = () => {
  return (
    <section id="roadmap" className="relative py-32 px-8 bg-primary-fixed/50 overflow-hidden">
      {/* Soft orb halos for atmosphere */}
      <div className="absolute top-20 right-[10%] w-72 h-72 bg-white/60 rounded-full blur-[90px]" />
      <div className="absolute bottom-20 left-[15%] w-80 h-80 bg-primary-fixed-dim/40 rounded-full blur-[120px]" />

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="grid md:grid-cols-2 gap-12 items-end mb-16">
          <div>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/70 text-primary-container text-xs font-semibold tracking-widest uppercase border border-primary/10 backdrop-blur-sm">
              <span className="material-symbols-outlined text-sm">route</span>
              The Learning Path
            </span>
            <h2 className="mt-6 font-headline text-5xl md:text-7xl font-extrabold tracking-tighter text-on-surface leading-[1.02]">
              Every Session,
              <br />
              <span className="italic font-light">a Step Toward Mastery</span>
            </h2>
          </div>
          <p className="font-body text-lg text-on-surface-variant leading-relaxed max-w-md md:justify-self-end">
            No more one-time answers. Your roadmap branches with every breakthrough, recalibrating around weak areas so progress compounds.
          </p>
        </div>

        {/* Roadmap canvas */}
        <div className="relative w-full rounded-[2.5rem] bg-white/60 backdrop-blur-sm border border-white/80 shadow-[0_30px_80px_-20px_rgba(11,13,20,0.12)] p-6 md:p-10">
          <div className="relative w-full aspect-[16/10] md:aspect-[16/8]">
            {/* Dashed connector path */}
            <svg
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            >
              <path
                d={pathD}
                stroke="#0B0D14"
                strokeWidth="0.25"
                strokeDasharray="0.8 1.2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                opacity="0.55"
              />
            </svg>

            {/* Nodes */}
            {nodes.map((n, i) => (
              <div
                key={n.step}
                className="absolute -translate-x-1/2 -translate-y-1/2 group"
                style={{ left: `${n.x}%`, top: `${n.y}%` }}
              >
                {/* Label floats above */}
                <div className="absolute left-1/2 -translate-x-1/2 -top-16 text-center whitespace-nowrap">
                  <div className="font-headline text-sm md:text-base font-bold text-on-surface tracking-tight">
                    {n.title}
                  </div>
                  <div className="text-[10px] md:text-xs font-semibold text-primary-container uppercase tracking-widest mt-0.5">
                    Step {n.step}
                  </div>
                </div>
                {/* Circle node */}
                <div
                  className="relative flex items-center justify-center rounded-full bg-luminous-gradient shadow-[0_12px_30px_-6px_rgba(139,126,232,0.7)] ring-4 ring-white/70 transition-transform duration-500 group-hover:scale-110"
                  style={{
                    width: `${32 + i * 6}px`,
                    height: `${32 + i * 6}px`,
                  }}
                >
                  <span className="font-headline text-white text-xs md:text-sm font-extrabold">
                    {n.step}
                  </span>
                </div>
                {/* Subtitle pops on hover */}
                <div className="absolute left-1/2 -translate-x-1/2 top-full mt-3 w-52 text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <p className="text-xs font-body text-on-surface-variant leading-snug bg-white/95 rounded-xl px-3 py-2 border border-outline-variant shadow-premium">
                    {n.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Adaptation caption badges */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-luminous-gradient text-white text-xs font-semibold tracking-wide shadow-[0_10px_24px_-10px_rgba(139,126,232,0.7)]">
              <span className="material-symbols-outlined text-sm">trending_up</span>
              Progress boosts
            </span>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 border border-primary/10 text-primary-container text-xs font-semibold tracking-wide">
              <span className="material-symbols-outlined text-sm">tune</span>
              Weak areas adjusted
            </span>
          </div>
        </div>

        {/* Step list — always visible, zero-JS, mobile-friendly recap */}
        <div className="mt-16 grid md:grid-cols-3 gap-6">
          {nodes.map((n) => (
            <div
              key={n.step}
              className="group relative bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/80 hover:bg-white transition-all duration-300 hover:-translate-y-1 shadow-[0_8px_24px_-12px_rgba(11,13,20,0.08)]"
            >
              <div className="flex items-start gap-4">
                <div className="shrink-0 w-10 h-10 rounded-full bg-luminous-gradient flex items-center justify-center text-white font-headline font-bold text-sm shadow-[0_8px_20px_-6px_rgba(139,126,232,0.6)]">
                  {n.step}
                </div>
                <div>
                  <div className="text-[10px] font-semibold text-primary-container uppercase tracking-widest mb-1">
                    Step {n.step}
                  </div>
                  <h3 className="font-headline text-lg font-bold text-on-surface tracking-tight">
                    {n.title}
                  </h3>
                  <p className="mt-1 text-sm text-on-surface-variant leading-relaxed">
                    {n.subtitle}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
