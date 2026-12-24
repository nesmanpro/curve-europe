import scraped from "@/content/specs.json";
import type { Product } from "./shop";

export type SpecSet = { name: string; rows: [label: string, value: string][] };
export type SpecSection = { title: string; sets: SpecSet[] };

const text = (html: string) => html.replace(/\s+/g, " ").replace(/<br\s*\/?>|<\/(p|li)>/g, "\n").replace(/<[^>]+>/g, "")
  .replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
  .split("\n").map((l) => l.replace(/^\s*-\s+/, "").trim()).filter(Boolean).join("\n");

/** A heading such as "Specs" or "Frameset includes" and the table or list right after it. */
const BLOCK = /<(h[2-4]|p)>(?:\s|<strong>)*([^<]{3,60}?)(?:\s|:|<br\s*\/?>|<\/strong>)*<\/\1>(?:\s|<br\s*\/?>)*(<table>[\s\S]*?<\/table>|<ul>[\s\S]*?<\/ul>|<p>- [\s\S]*?<\/p>)/g;
const TITLE = /specs$|specifications$|includes$|included\??$|in the box$|^product info$|^frameset$/i;

function rowsOf(block: string): SpecSet["rows"] {
  if (block.startsWith("<table"))
    return [...block.matchAll(/<tr>([\s\S]*?)<\/tr>/g)]
      .map(([, r]) => [...r.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => text(c[1])))
      .filter((c) => c.length > 1 && c[1]).map(([k, ...v]) => [k.replace(/:$/, ""), v.join("\n")]);
  const rows: SpecSet["rows"] = [], loose: string[] = [];
  for (const line of text(block).split("\n")) {
    const m = line.match(/^([A-Z][^:.]{2,24}): (.+)$/);
    if (m) rows.push([m[1], m[2]]); else loose.push(line);
  }
  if (loose.length) rows.push([rows.length ? "Details" : "", loose.join("\n")]);
  return rows;
}

/** The specifications of a product, and its description without the ones that were written inside it. */
export function specsFor(p: Product): { specs: SpecSection[]; story: string } {
  const specs = [...((scraped as unknown as Record<string, SpecSection[]>)[p.handle] ?? [])];
  const story = p.body.replace(BLOCK, (all, _tag, heading: string, block: string) => {
    const title = heading.replace(/&#39;|&rsquo;/g, "’").trim(), rows = TITLE.test(title) ? rowsOf(block) : [];
    if (!rows.length) return all;
    specs.push({ title: /specs$|specifications$/i.test(title) ? "Specifications" : title, sets: [{ name: "", rows }] });
    return "";
  });
  return { specs, story: story.trim() };
}
