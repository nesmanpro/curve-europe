/** The Curve logo as single strokes: a hollow line, like a road seen from above. */
const letters = [
  "M58 22C52 13 43 9 33 9C17 9 9 21 9 35V65C9 79 17 91 33 91C43 91 52 87 58 78",
  "M9 9V63C9 80 18 91 33 91C48 91 57 80 57 63V9",
  "M9 91V9H33C48 9 57 18 57 32C57 46 48 55 33 55H28L57 91",
  "M7 9L33 91L59 9",
  "M57 9H9V91H57M9 50H49",
];
export function Wordmark({ gap = 118, weight = 17, hollow = 0.42, className }: { gap?: number; weight?: number; hollow?: number; className?: string }) {
  const w = gap * 4 + 66;
  const draw = (cls: string, sw: number) => (
    <g className={cls} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {letters.map((d, i) => <path key={i} d={d} transform={`translate(${i * gap} 0)`} pathLength={1} />)}
    </g>
  );
  return (
    <svg className={className} viewBox={`0 0 ${w} 100`} role="img" aria-label="Curve Cycling">
      {draw("wm-out", weight)}
      {hollow > 0 && draw("wm-in", weight * hollow)}
    </svg>
  );
}
