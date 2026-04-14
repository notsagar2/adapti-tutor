export function ProgressRing({
  value = 0,
  size = 96,
  stroke = 10,
  label,
}: {
  value?: number; // 0..1 or 0..100
  size?: number;
  stroke?: number;
  label?: string;
}) {
  const pct = value > 1 ? value : value * 100;
  const clamped = Math.max(0, Math.min(100, pct));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="currentColor"
          strokeWidth={stroke}
          fill="transparent"
          className="text-surface-container-high"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#grad)"
          strokeWidth={stroke}
          fill="transparent"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700"
        />
        <defs>
          <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#BFB7F6" />
            <stop offset="100%" stopColor="#8B7EE8" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-headline text-2xl font-bold text-on-surface">
          {Math.round(clamped)}%
        </span>
        {label && <span className="text-xs text-on-surface-variant">{label}</span>}
      </div>
    </div>
  );
}

export default ProgressRing;
