/** A hundred promises, and how many were kept: one dot each. Percentages are hard, dots can be counted. */
export function Hundred({ kept, label, ours = false }: { kept: number; label: string; ours?: boolean }) {
  const right = Math.round(Math.min(Math.max(kept, 0), 100));
  return (
    <svg role="img" aria-label={label} viewBox="0 0 200 100" className="w-full max-w-88">
      {Array.from({ length: 100 }, (_, at) => {
        const good = at < right;
        const shape = { cx: (at % 20) * 10 + 5, cy: Math.floor(at / 20) * 20 + 10 };
        // The missed ones are rings: without the colour the picture says the same.
        return good ? (
          <circle
            key={at}
            {...shape}
            r={3.9}
            fill={ours ? 'var(--ours-core)' : 'var(--ink)'}
            stroke="var(--ink)"
            strokeWidth={ours ? 1.4 : 0}
          />
        ) : (
          <circle key={at} {...shape} r={3.2} fill="none" stroke="var(--loss)" strokeWidth={1.6} />
        );
      })}
    </svg>
  );
}
