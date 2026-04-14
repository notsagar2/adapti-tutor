'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useStudentStore } from '@/store/useStudentStore';
import { cn } from '@/lib/utils';

const items = [
  { href: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { href: '/chat', label: 'Tutor Chat', icon: '💬' },
  { href: '/quiz', label: 'Quizzes', icon: '📝' },
  { href: '/progress', label: 'Progress', icon: '📈' },
  { href: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { name, email, signOut } = useStudentStore();

  return (
    <aside className="hidden md:flex w-64 flex-col bg-surface-container-low border-r border-outline-variant/40 p-5">
      <Link href="/dashboard" className="flex items-center gap-2 mb-8 px-2">
        <div className="w-10 h-10 rounded-2xl bg-luminous-gradient flex items-center justify-center text-white font-bold">
          A
        </div>
        <div className="font-headline text-lg font-bold text-on-surface">Adapti</div>
      </Link>

      <nav className="flex flex-col gap-1 flex-1">
        {items.map((it) => {
          const active = pathname === it.href || pathname.startsWith(it.href + '/');
          return (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition',
                active
                  ? 'bg-primary-fixed text-primary-container shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              )}
            >
              <span className="text-lg">{it.icon}</span>
              {it.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 p-4 rounded-2xl bg-surface-container-high">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-luminous-gradient flex items-center justify-center text-white text-sm font-bold">
            {(name || 'S')[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-on-surface truncate">{name || 'Student'}</div>
            <div className="text-xs text-on-surface-variant truncate">{email || 'guest'}</div>
          </div>
        </div>
        <button
          onClick={() => {
            signOut();
            router.push('/');
          }}
          className="mt-3 w-full text-xs text-on-surface-variant hover:text-on-surface transition"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
