// Complete-bike specifications (frameset, groupsets, wheelsets, finishing kit) are not in the shop's product feed,
// only on its product pages. This reads them from there: npm run specs
import { readFile, writeFile } from "node:fs/promises";

const products = JSON.parse(await readFile("content/products.json", "utf8"));
const WANTED = /^(Frameset|Groupset Options|Wheelset|Finishing Kit|What's Included\?|Product Info|What's in the box\?)$/;
const LABELS = ["Shifter/Levers", "Brakes", "Crank", "Bottom Bracket", "Rear Derailleur", "Cassette", "Chain", "Fork", "Headset", "Seat Clamp", "Other", "Stem", "Seatpost", "Saddle", "Tyres", "Bar Tape"];
const entities = { amp: "&", nbsp: " ", quot: '"', lt: "<", gt: ">", rsquo: "’", ndash: "–" };
const text = (html) => html.replace(/\n/g, " ").replace(/<br\s*\/?>|<\/(p|li|tr)>/g, "\n").replace(/<[^>]*>/g, "")
  .replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10))).replace(/&(\w+);/g, (m, n) => entities[n] ?? m)
  .replace(/[ \t\u00a0]+/g, " ").trim();

/** One product (the GXR4) has its lines run together: break them again before each known label. */
const unglue = (s) => s.includes("\n") ? s : s
  .replace(new RegExp(`(?<=[a-z0-9.)%"]|RHF)(?=(?:${LABELS.join("|")}) - )`, "g"), "\n")
  .replace(/(?<=[a-z0-9"])-(?=SRAM )/g, "\n").replace(/(?<=T-Type)(?=Shifter)/g, "\n")
  .replace(/(?<=[a-z:"C])(?=- (?:\d|Hub|Spokes))|(?<=nipples)(?=Dirt)|(?<=700C|")(?=Curve carbon)|(?<=deep)(?=- )|(?<=lock)(?=- )/gi, "\n")
  .replace(/(?<=Bar)(?=XXS:)|(?<=Course)(?=XXS)|(?=Please Note)/g, "\n");

function sets(title, raw) {
  if (/in the box/i.test(title)) return [{ name: "", rows: [["", raw.replace(/ *\n+ */g, "\n")]] }];
  const out = [];
  let set;
  const open = (name) => out.push((set = { name, rows: [] }));
  for (const line of unglue(raw).split("\n").map((l) => l.trim())) {
    if (!line || line === "-" || /^Please Note/i.test(line) || /wheels:$/i.test(line)) continue;
    // Australian extras with a price in AUD do not belong in the European shop.
    if (/AUD|^\*\*/.test(line)) continue;
    const wheel = title === "Wheelset", bullet = /^-\s*/.test(line), body = line.replace(/^-\s*/, "");
    if ((title === "Groupset Options" && /^SRAM /.test(line)) || (wheel && !bullet)) { open(line); continue; }
    if (!set) open("");
    if (/^(XXS|XS|SM)\b/.test(body) && set.rows.length) { set.rows.at(-1)[1] += `\n${body}`; continue; }
    const m = body.match(wheel || /^[^-]{3,30}:/.test(body) ? /^([A-Z][^:]{2,30}):\s*(.+)$/ : /^([A-Z][^:]{2,24}?) - (.+)$/);
    if (m) set.rows.push([m[1].replace("Tyre clearance", "Tyre Clearance"), m[2].replace(/ - See definitions.*HERE$/, "").trim()]);
    else if (wheel && /internal/.test(body)) set.rows.push(["Rim", body]);
    else if (/Optional Extra$/i.test(body)) set.rows.push([body.replace(/\s*Optional Extra$/i, ""), "Optional extra"]);
    else if (set.rows.length) set.rows.at(-1)[1] += `\n${body}`;
    else set.rows.push(["", body]);
  }
  return out;
}

const specs = {};
// One at a time: the shop answers 429 to a burst. A page that keeps failing stops the script before it writes anything.
async function page(handle) {
  for (let n = 1; ; n++) {
    const res = await fetch(`https://curvecycling.eu/products/${handle}`);
    if (res.ok) return res.text();
    if (n === 4) throw new Error(`${handle}: ${res.status}`);
    await new Promise((r) => setTimeout(r, n * 4000));
  }
}
for (const { handle } of products) {
  const html = await page(handle);
  const sections = [];
  for (const [d] of html.matchAll(/<details\b[\s\S]*?<\/details>/g)) {
    const title = text(d.match(/accordion__title[^>]*>([\s\S]*?)<\/h/)?.[1] ?? ""), body = d.match(/accordion__content[^>]*>([\s\S]*)/)?.[1];
    if (WANTED.test(title) && body) sections.push({ title: title.replace(" Options", ""), sets: sets(title, text(body)) });
  }
  if (sections.length) specs[handle] = sections;
}
await writeFile("content/specs.json", JSON.stringify(Object.fromEntries(Object.entries(specs).sort()), null, 1) + "\n");
console.log(Object.keys(specs).join("\n"));
