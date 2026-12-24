"use client";
import { useRef } from "react";
import { ScrollTrigger } from "@/lib/motion";
import { useLetters } from "./Title";

type Props = { lines: string[]; as?: "h1" | "h2"; max?: number; room?: number; className?: string };
/** Headline whose letters climb into place. Sized so its longest line fits. */
export function Wide(props: Props) { return <Headline key={props.lines.join("|")} {...props} />; }
function Headline({ lines, as: Tag = "h2", max = 11, room = 92, className = "" }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  // The size below is for the average letter; once the real font is in, trim it if a line still runs over.
  useLetters(ref, (el) => {
    const over = Math.max(...[...el.children].map((c) => (c as HTMLElement).scrollWidth)) / el.clientWidth;
    if (over > 1) { el.style.setProperty("--trim", (0.99 / over).toFixed(3)); ScrollTrigger.refresh(); }
  });
  const chars = Math.max(...lines.map((l) => l.length));
  return (
    <Tag ref={ref} className={`wide rising ${className}`} aria-label={lines.join(" ")} style={{ "--fit": `${(room / (chars * 0.6)).toFixed(2)}vw`, "--max": `${max}rem` } as React.CSSProperties}>
      {lines.map((l) => <span key={l} className="title-line">{l}</span>)}
    </Tag>
  );
}
