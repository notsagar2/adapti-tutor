// QuizPrompt: entry point to the dual-mode Practice Lab.
import Link from 'next/link';

export function QuizPrompt() {
  return (
    <Link
      href="/quiz"
      className="block p-4 rounded-2xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 transition-all"
    >
      <div className="text-xs uppercase tracking-wider text-primary font-bold">Practice Lab</div>
      <div className="font-medium text-on-surface mt-1">
        Ready to sharpen up? Try a quick Quiz or a Socratic Q&amp;A.
      </div>
      <div className="text-xs text-on-surface-variant mt-1">
        Two modes · adapted to your weak areas →
      </div>
    </Link>
  );
}
