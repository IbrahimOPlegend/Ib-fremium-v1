export function LogoMark({ size = 40, dark = false }: { size?: number; dark?: boolean }) {
  // Custom IB monogram: emerald "I" bar + geometric "B" bowl, spark = AI.
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="IB AI logo" className="shrink-0">
      <rect width="64" height="64" rx="16" fill={dark ? '#FFFFFF' : '#064E3B'} />
      <rect x="15" y="14" width="7" height="36" rx="3.5" fill="#10B981" />
      <path d="M28 14h8a18 18 0 0 1 0 36h-8z" fill="none" stroke={dark ? '#064E3B' : '#D1FAE5'} strokeWidth="7" strokeLinejoin="round" />
      <path d="M47 8l1.6 3.8L52.4 13.4l-3.8 1.6L47 18.8l-1.6-3.8-3.8-1.6 3.8-1.6L47 8z" fill="#10B981" />
    </svg>
  );
}

export default function Logo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <LogoMark size={compact ? 34 : 40} dark={light} />
      {!compact && (
        <span className="leading-none">
          <span className={`block text-[19px] font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
            IB <span className="text-primary">AI</span>
          </span>
          <span className={`block text-[9.5px] font-semibold tracking-[0.14em] uppercase mt-0.5 ${light ? 'text-mint/80' : 'text-muted'}`}>
            Imagination Without Limits
          </span>
        </span>
      )}
    </span>
  );
}
