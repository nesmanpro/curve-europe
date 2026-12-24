/** Text whose letters can climb out from behind a line, one after another (see "Opening" in globals.css). */
export function Rise({ text, from = 0 }: { text: string; from?: number }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span className="rise" aria-hidden>
        {[...text].map((c, i) => <i key={i} style={{ "--i": from + i } as React.CSSProperties}>{c === " " ? "\u00a0" : c}</i>)}
      </span>
    </>
  );
}
