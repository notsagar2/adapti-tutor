// TeachingStyleBadge: Shows the current active teaching style.
'use client';

interface TeachingStyleBadgeProps {
    readonly style?: 'step_by_step' | 'analogy_based' | 'visual_hint' | 'socratic' | 'auto';
}

const styleLabels: Record<string, { label: string; color: string }> = {
    step_by_step: { label: 'Step by Step', color: 'bg-blue-100 text-blue-700' },
    analogy_based: { label: 'Analogy Based', color: 'bg-orange-100 text-orange-700' },
    visual_hint: { label: 'Visual Hints', color: 'bg-emerald-100 text-emerald-700' },
    socratic: { label: 'Socratic', color: 'bg-violet-100 text-violet-700' },
    auto: { label: 'Auto', color: 'bg-slate-100 text-slate-700' },
};

export default function TeachingStyleBadge({ style = 'auto' }: TeachingStyleBadgeProps) {
    const { label, color } = styleLabels[style] ?? styleLabels.auto;

    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${color}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {label}
        </span>
    );
}
