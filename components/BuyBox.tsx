"use client";
import Image from "next/image";
import { useState } from "react";
import { addToCart } from "@/lib/cart";
import type { Photo } from "@/lib/backdrop";
import { money } from "@/lib/format";
import type { Product } from "@/lib/shop";
import type { SpecSection, SpecSet } from "@/lib/specs";
import { Ink } from "./Ink";

/** Do the options come with their own photos? */
const looks = (p: Product) => new Set(p.variants.map((v) => v.image).filter(Boolean)).size > 1;
const words = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
/** Of several groupsets or wheelsets, the one that shares most words with the chosen options. */
function chosen(sets: SpecSet[], picked: string[]) {
  if (sets.length < 2) return sets[0];
  const have = new Set(picked.flatMap(words));
  const score = (s: SpecSet) => words(s.name).filter((w) => have.has(w)).length;
  return sets.reduce((a, b) => (score(b) > score(a) ? b : a));
}

/** A photo beside the options, then price and shipping, the button, and the specifications of what is chosen. */
export function BuyBox({ p, photo, specs, shipping, lead }: { p: Product; photo?: Photo; specs: SpecSection[]; shipping?: string; lead?: string }) {
  const [picked, setPicked] = useState(() => (p.variants.find((v) => v.available) ?? p.variants[0]).options);
  const variant = p.variants.find((v) => v.options.every((o, i) => o === picked[i]));
  const service = p.collections.includes("rental");

  const choose = (i: number, value: string) => {
    let next = picked.map((o, n) => (n === i ? value : o));
    // Not every combination exists: fall back to the closest one that does.
    if (!p.variants.some((v) => v.options.every((o, n) => o === next[n]))) {
      const near = p.variants.filter((v) => v.options[i] === value).sort((a, b) => Number(b.available) - Number(a.available))[0];
      if (near) next = near.options;
    }
    setPicked(next);
  };
  const src = (looks(p) && variant?.image) || photo?.src;
  return (
    <section className="choose" id="buy" data-solo={!src || undefined}>
      {src && <div className="choose-photo"><Image key={src} src={src} alt={p.title} width={photo?.width ?? 1200} height={photo?.height ?? 1200} sizes="(max-width: 900px) 100vw, 48vw" /></div>}
      <div className="buy">
        {p.options.filter((o) => !(o.name === "Title" && o.values[0] === "Default Title")).map((o) => {
          const i = p.options.indexOf(o);
          return (
            <fieldset key={o.name}>
              <legend>{o.name}</legend>
              <div>
                {o.values.map((v) => {
                  const ok = p.variants.some((x) => x.available && x.options[i] === v && x.options.every((y, n) => n >= i || y === picked[n]));
                  return <label key={v} data-out={!ok}><input type="radio" name={o.name} checked={picked[i] === v} onChange={() => choose(i, v)} /><span>{v}</span></label>;
                })}
              </div>
            </fieldset>
          );
        })}
        <div className="buy-price">
          <p>{variant ? money(variant.price) : "Unavailable"}{variant?.compareAt && variant.compareAt > variant.price ? <s>{money(variant.compareAt)}</s> : null}</p>
          {shipping && <small>{shipping}<br />Taxes included for EU customers</small>}
        </div>
        {service
          ? <a className="btn btn-buy" href={`https://curvecycling.eu/products/${p.handle}`}>Book now<Ink /></a>
          : <button className="btn btn-buy" disabled={!variant?.available} onClick={() => variant && addToCart({ variantId: variant.id, handle: p.handle, title: p.title, variant: variant.title, price: variant.price, image: variant.image ?? p.images[0]?.src })}>{variant?.available ? "Add to cart" : "Sold out"}{variant?.available && lead && <small>{lead}</small>}<Ink /></button>}
        {!service && !variant?.available && <p className="fine">For info on availability, please contact <a href="mailto:malaga@curvecycling.com">malaga@curvecycling.com</a> or call us on <a href="tel:+34952358501">+34 952 358 501</a>.</p>}
        {specs.length > 0 && (
          <div className="specs">
            {specs.map((s) => {
              const set = chosen(s.sets, picked);
              return (
                <section key={s.title}>
                  <h3>{s.title}{set.name && <span>{set.name}</span>}</h3>
                  <dl>{set.rows.map(([k, v], i) => <div key={k + i} data-plain={!k || undefined}>{k && <dt>{k}</dt>}<dd>{v.split(/\n| \| /).map((l, n) => <span key={n}>{l}</span>)}</dd></div>)}</dl>
                </section>
              );
            })}
            {p.collections.includes("complete-bikes") && <p className="fine">Spec subject to change according to availability.</p>}
          </div>
        )}
      </div>
    </section>
  );
}
