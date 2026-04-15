'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import type { CourseTopicNode } from '@/types/course';
import { cn } from '@/lib/utils';

interface SkillNodeProps {
  courseId: string;
  node: CourseTopicNode;
  index: number;
}

const stateConfig = {
  locked: {
    container: 'bg-surface-container-low border-outline-variant opacity-60',
    iconWrap: 'bg-slate-200 text-slate-400',
    icon: 'lock',
    badge: 'bg-slate-500/10 text-slate-500 border-slate-300',
    badgeLabel: 'Locked',
    cta: null,
  },
  active: {
    container: 'bg-white border-primary/30 shadow-[0_20px_50px_-20px_rgba(139,126,232,0.35)]',
    iconWrap: 'bg-luminous-gradient text-white shadow-[0_12px_30px_-8px_rgba(139,126,232,0.7)]',
    icon: 'play_arrow',
    badge: 'bg-primary/10 text-primary-container border-primary/20',
    badgeLabel: 'Active',
    cta: 'Start Lesson',
  },
  completed: {
    container: 'bg-emerald-50/80 border-emerald-300 shadow-[0_20px_50px_-20px_rgba(16,185,129,0.3)]',
    iconWrap: 'bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-[0_12px_30px_-8px_rgba(16,185,129,0.6)]',
    icon: 'check',
    badge: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20',
    badgeLabel: 'Mastered',
    cta: 'Review',
  },
  remediation: {
    container: 'bg-amber-50/80 border-amber-300 shadow-[0_20px_50px_-20px_rgba(245,158,11,0.35)]',
    iconWrap: 'bg-gradient-to-br from-amber-400 to-amber-600 text-white',
    icon: 'warning',
    badge: 'bg-amber-500/15 text-amber-700 border-amber-500/30',
    badgeLabel: 'Needs Review',
    cta: 'Review Topic',
  },
} as const;

export const SkillNode = ({ courseId, node, index }: SkillNodeProps) => {
  const cfg = stateConfig[node.state];
  const href = `/courses/${courseId}/${node.slug}`;
  const disabled = node.state === 'locked';

  const content = (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4, ease: 'easeOut' }}
      className={cn(
        'relative rounded-3xl border p-6 transition-all duration-300',
        cfg.container,
        !disabled && 'hover:-translate-y-1 cursor-pointer'
      )}
    >
      {/* Pulse ring for active */}
      {node.state === 'active' && (
        <span className="absolute inset-0 rounded-3xl border-2 border-primary/40 animate-pulse pointer-events-none" />
      )}

      <div className="flex items-start gap-4">
        <div
          className={cn(
            'relative w-14 h-14 rounded-2xl flex items-center justify-center shrink-0',
            cfg.iconWrap
          )}
        >
          <span className="material-symbols-outlined text-[28px]">{cfg.icon}</span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={cn(
                'inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest border',
                cfg.badge
              )}
            >
              {cfg.badgeLabel}
            </span>
            <span className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-widest">
              Step {node.order}
            </span>
            <span className="text-[10px] font-semibold text-on-surface-variant">
              · {node.estTime}
            </span>
          </div>
          <h3 className="mt-2 font-headline text-xl font-bold text-on-surface tracking-tight truncate">
            {node.title}
          </h3>
          <p className="mt-1 text-sm text-on-surface-variant leading-relaxed line-clamp-2">
            {node.summary}
          </p>

          {node.state === 'completed' && typeof node.masteryScore === 'number' && (
            <div className="mt-3 text-xs text-emerald-700 font-semibold">
              Mastery {Math.round(node.masteryScore)}% ·{' '}
              {node.completedAt
                ? new Date(node.completedAt).toLocaleDateString()
                : 'completed'}
            </div>
          )}

          {disabled && node.prerequisites.length > 0 && (
            <div className="mt-3 text-xs text-on-surface-variant">
              Unlocks after: {node.prerequisites.join(', ')}
            </div>
          )}

          {cfg.cta && (
            <div className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary-container">
              {cfg.cta}
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );

  if (disabled) {
    return <div aria-disabled="true">{content}</div>;
  }
  return <Link href={href}>{content}</Link>;
};
