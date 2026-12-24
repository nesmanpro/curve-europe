import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** The brand faces are licensed files, not packages. Whatever is in public/fonts is used; a missing one falls back. First match wins. */
const FACES: { family: string; weight: string; match: RegExp }[] = [
  { family: "MD Nichrome", weight: "100 800", match: /nichrome.*-dark\b/i },
  { family: "MD Nichrome", weight: "801 1000", match: /nichrome.*-bold\b/i },
  { family: "Neue Montreal", weight: "100 450", match: /neue ?montreal-regular\b/i },
  { family: "Neue Montreal", weight: "451 600", match: /neue ?montreal-medium\b/i },
  { family: "Neue Montreal", weight: "601 1000", match: /neue ?montreal-bold\b/i },
];
const FORMATS = { woff2: "woff2", woff: "woff", otf: "opentype", ttf: "truetype" };
const rank = (f: string) => Object.keys(FORMATS).indexOf(f.split(".").pop()!.toLowerCase());

export function brandFonts() {
  const dir = join(process.cwd(), "public/fonts");
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => rank(f) >= 0).sort((a, b) => rank(a) - rank(b)) : [];
  const face = (family: string, weight: string, file: string) =>
    `@font-face{font-family:"${family}";font-weight:${weight};font-display:swap;src:url("/fonts/${encodeURIComponent(file)}") format("${Object.values(FORMATS)[rank(file)]}")}`;
  const css = FACES.flatMap(({ family, weight, match }) => { const f = files.find((x) => match.test(x)); return f ? [face(family, weight, f)] : []; });
  const variable = files.find((f) => /neue ?montreal-variable\b/i.test(f));
  if (variable && !css.some((c) => c.includes("Neue Montreal"))) css.push(face("Neue Montreal", "100 900", variable));
  return css.join("");
}
