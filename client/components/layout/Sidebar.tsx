'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useStudentStore } from '@/store/useStudentStore';
import { cn } from '@/lib/utils';
import {
  IconHome,
  IconLayers,
  IconMessage,
  IconTarget,
  IconChart,
  IconSettings,
  IconLogout,
  IconSparkle,
  IconArrowRight,
} from '@/components/ui/Icons';

type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  group: 'learn' | 'account';
};

const items: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: <IconHome />, group: 'learn' },
  { href: '/courses', label: 'Courses', icon: <IconLayers />, group: 'learn' },
  { href: '/chat', label: 'Tutor Chat', icon: <IconMessage />, group: 'learn' },
  { href: '/quiz', label: 'Practice', icon: <IconTarget />, group: 'learn' },
  { href: '/progress', label: 'Progress', icon: <IconChart />, group: 'learn' },
  { href: '/settings', label: 'Settings', icon: <IconSettings />, group: 'account' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { name, email, signOut, streakDays } = useStudentStore();

  const learn = items.filter((i) => i.group === 'learn');
  const account = items.filter((i) => i.group === 'account');

  return (
    <aside className="hidden md:flex w-[260px] flex-col bg-surface-bright border-r border-outline-variant/50 p-5">
      {/* Brand */}
      <Link href="/dashboard" className="flex items-center gap-3 mb-8 px-2">
        <div className="relative w-10 h-10 rounded-2xl bg-luminous-gradient flex items-center justify-center text-white font-bold shadow-premium">
          A
          <span className="absolute -inset-px rounded-2xl ring-1 ring-white/40" />
        </div>
        <div>
          <div className="font-headline text-lg font-semibold text-on-surface leading-tight">
            Adapti
          </div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-on-surface-variant">
            Tutor Studio
          </div>
        </div>
      </Link>

      {/* Nav */}
      <nav className="flex flex-col gap-6 flex-1">
        <NavGroup label="Learn" items={learn} pathname={pathname} />
        <NavGroup label="Account" items={account} pathname={pathname} />

        {/* Streak teaser */}
        <div className="mt-auto p-4 rounded-[1.5rem] bg-gradient-to-br from-primary-fixed to-primary-fixed-dim/80 border border-primary-fixed-dim/60">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-primary-container/80 font-semibold">
            <IconSparkle size={12} /> Daily streak
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-headline text-3xl font-semibold text-on-surface tabular-nums">
              {streakDays}
            </span>
            <span className="text-xs text-on-surface-variant">days</span>
          </div>
          <Link
            href="/progress"
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-primary-container hover:gap-1.5 transition-all"
          >
            View progress <IconArrowRight size={12} />
          </Link>
        </div>
      </nav>

      {/* User card */}
      <div className="mt-5 p-3 rounded-[1.5rem] bg-surface-container-low border border-outline-variant/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-luminous-gradient flex items-center justify-center text-white text-sm font-bold shadow-sm">
            {(name || 'S')[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-on-surface truncate">
              {name || 'Student'}
            </div>
            <div className="text-xs text-on-surface-variant truncate">
              {email || 'guest'}
            </div>
          </div>
          <button
            onClick={() => {
              signOut();
              router.push('/');
            }}
            aria-label="Sign out"
            className="shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition"
          >
            <IconLogout size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function NavGroup({
  label,
  items,
  pathname,
}: {
  label: string;
  items: NavItem[];
  pathname: string;
}) {
  return (
    <div>
      <div className="px-3 mb-2 text-[10px] uppercase tracking-[0.18em] text-on-surface-variant/80 font-semibold">
        {label}
      </div>
      <div className="flex flex-col gap-1">
        {items.map((it) => {
          const active =
            pathname === it.href || pathname.startsWith(it.href + '/');
          return (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                'group relative flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-all',
                active
                  ? 'bg-primary-fixed/80 text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
              )}
            >
              {active && (
                <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-luminous-gradient" />
              )}
              <span
                className={cn(
                  'w-8 h-8 rounded-xl flex items-center justify-center transition-colors',
                  active
                    ? 'bg-white text-primary-container shadow-sm'
                    : 'bg-surface-container-low text-on-surface-variant group-hover:bg-white group-hover:text-primary-container'
                )}
              >
                {it.icon}
              </span>
              <span className="flex-1">{it.label}</span>
              {active && <IconArrowRight size={14} />}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
