const HALF_LIFE = 5730; // years, carbon-14
const SPAN = 9; // half-lives shown
const W = 900;
const H = 100;

const remaining = (halfLives: number) => 2 ** -halfLives;
const points = Array.from({ length: 181 }, (_, i) => {
  const h = (i / 180) * SPAN;
  return `${((h / SPAN) * W).toFixed(1)},${((1 - remaining(h)) * H).toFixed(2)}`;
});
const marks = Array.from({ length: SPAN }, (_, i) => i);

/** The carbon-14 decay curve, plotted from its half-life. */
export function DecayCurve() {
  return (
    <figure aria-label="Carbon-14 decay curve: half of it is left after 5,730 years, a quarter after 11,460." className="relative">
      <div className="relative h-32 sm:h-40">
        <svg aria-hidden viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          {marks.slice(1).map((h) => (
            <line key={h} x1={(h / SPAN) * W} x2={(h / SPAN) * W} y1={(1 - remaining(h)) * H} y2={H} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
          ))}
          <polyline points={points.join(' ')} fill="none" stroke="var(--accent)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
        {marks.slice(1, 4).map((h) => (
          <span key={h} aria-hidden className="absolute pb-1 pl-1.5 font-mono text-xs text-fg-2" style={{ left: `${(h / SPAN) * 100}%`, bottom: `${remaining(h) * 100}%` }}>
            {remaining(h) * 100}%
          </span>
        ))}
      </div>
      <figcaption aria-hidden className="absolute right-0 top-0 text-right text-sm text-fg-3">Carbon-14 remaining, by age</figcaption>
      <div aria-hidden className="relative h-7 border-t border-line-strong font-mono text-[11px] text-fg-3">
        {marks.map((h) => (
          <span key={h} className={`absolute top-1.5 ${h ? '-translate-x-1/2' : ''} ${h % 3 ? 'max-md:hidden' : ''}`} style={{ left: `${(h / SPAN) * 100}%` }}>
            {h ? (h * HALF_LIFE).toLocaleString('en-US') : '0 years'}
          </span>
        ))}
      </div>
    </figure>
  );
}
