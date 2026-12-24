"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { checkoutUrl, setCartOpen, setQty, useCart, useCartOpen } from "@/lib/cart";
import { cdnImage, money } from "@/lib/format";
import { HolidayNotice } from "./HolidayNotice";
import { Ink } from "./Ink";

export function CartDrawer() {
  const lines = useCart(), open = useCartOpen(), ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (open && !d?.open) d?.showModal(); if (!open && d?.open) d.close(); }, [open]);
  const total = lines.reduce((n, l) => n + l.price * l.qty, 0);
  return (
    <dialog ref={ref} className="cart" aria-label="Cart" data-lenis-prevent onClose={() => setCartOpen(false)} onClick={(e) => e.target === e.currentTarget && setCartOpen(false)}>
      <div className="cart-body">
        <div className="cart-head"><h2>Cart</h2><button className="link" onClick={() => setCartOpen(false)}>Close</button></div>
        {lines.length === 0 ? (
          <div className="cart-empty"><p>Your cart is empty.</p><Link className="btn" href="/shop">Go to the shop<Ink /></Link></div>
        ) : (
          <>
            <ul>
              {lines.map((l) => (
                <li key={l.variantId}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {l.image ? <img src={cdnImage(l.image, 200)} alt="" width={88} height={88} /> : <span />}
                  <div>
                    <Link href={`/products/${l.handle}`}>{l.title}</Link>
                    {l.variant !== "Default Title" && <p>{l.variant}</p>}
                    <div className="qty">
                      <button onClick={() => setQty(l.variantId, l.qty - 1)} aria-label={l.qty === 1 ? `Remove ${l.title}` : `One less ${l.title}`}>−</button>
                      <span>{l.qty}</span>
                      <button onClick={() => setQty(l.variantId, l.qty + 1)} aria-label={`One more ${l.title}`}>+</button>
                    </div>
                  </div>
                  <b>{money(l.price * l.qty)}</b>
                </li>
              ))}
            </ul>
            <div className="cart-foot">
              <p className="cart-total"><span>Total</span><b>{money(total)}</b></p>
              <p>Shipping calculated at checkout for EU orders.</p>
              <HolidayNotice />
              <a className="btn btn-wide" href={checkoutUrl(lines)}>Check out<Ink /></a>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
