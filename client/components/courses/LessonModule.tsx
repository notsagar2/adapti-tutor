'use client';

import React from 'react';
import type { LessonModule as LessonModuleType } from '@/types/course';
import { cn } from '@/lib/utils';

const toneStyles = {
  info: 'bg-emerald-50/80 border-emerald-200 text-emerald-900',
  warn: 'bg-amber-50/80 border-amber-200 text-amber-900',
  success: 'bg-emerald-50/80 border-emerald-200 text-emerald-900',
} as const;

const CodeBlock = ({ language, code }: { language?: string; code: string }) => (
  <div className="relative rounded-2xl overflow-hidden bg-[#0f1020] border border-white/10 shadow-[0_20px_50px_-20px_rgba(11,13,20,0.4)]">
    <div className="flex items-center gap-2 px-4 py-2 bg-[#1a1b2e] border-b border-white/5">
      <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
      <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/80" />
      <span className="w-2.5 h-2.5 rounded-full bg-green-400/80" />
      {language && (
        <span className="ml-3 text-[10px] uppercase tracking-widest text-white/40 font-mono">
          {language}
        </span>
      )}
    </div>
    <pre className="p-5 text-sm leading-relaxed font-mono text-slate-100 overflow-x-auto whitespace-pre">
      {code}
    </pre>
  </div>
);

export const LessonModule = ({ module }: { module: LessonModuleType }) => {
  switch (module.type) {
    case 'concept': {
      const tone = module.tone || 'info';
      return (
        <section
          className={cn(
            'rounded-3xl p-7 md:p-8 border-2',
            toneStyles[tone] || toneStyles.info
          )}
        >
          {module.header && (
            <h3 className="font-headline text-2xl font-bold tracking-tight mb-3">
              {module.header}
            </h3>
          )}
          {module.body && (
            <p className="text-base leading-relaxed">{module.body}</p>
          )}
          {module.bullets && module.bullets.length > 0 && (
            <ul className="mt-4 space-y-2 text-base leading-relaxed">
              {module.bullets.map((b, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      );
    }

    case 'syntax': {
      return (
        <section className="space-y-4">
          {module.header && (
            <h3 className="font-headline text-2xl font-bold text-on-surface tracking-tight">
              {module.header}
            </h3>
          )}
          {module.body && (
            <p className="text-base text-on-surface-variant leading-relaxed">{module.body}</p>
          )}
          <CodeBlock language={module.language} code={module.code || ''} />
        </section>
      );
    }

    case 'comparison': {
      return (
        <section className="space-y-4">
          {module.header && (
            <h3 className="font-headline text-2xl font-bold text-on-surface tracking-tight">
              {module.header}
            </h3>
          )}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-rose-500 mb-2">
                {module.beforeLabel || 'Before'}
              </div>
              <CodeBlock language={module.language} code={module.before || ''} />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 mb-2">
                {module.afterLabel || 'After'}
              </div>
              <CodeBlock language={module.language} code={module.after || ''} />
            </div>
          </div>
        </section>
      );
    }

    case 'note': {
      const tone = module.tone || 'warn';
      return (
        <aside
          className={cn(
            'rounded-2xl p-5 border-2 flex gap-3',
            toneStyles[tone] || toneStyles.warn
          )}
        >
          <span className="material-symbols-outlined text-[22px] shrink-0">
            {tone === 'warn' ? 'lightbulb' : tone === 'success' ? 'verified' : 'info'}
          </span>
          <div className="text-sm leading-relaxed">{module.body}</div>
        </aside>
      );
    }

    default:
      return null;
  }
};
