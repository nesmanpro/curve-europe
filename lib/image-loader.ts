"use client";
import { cdnImage } from "./format";
export default function shopifyLoader({ src, width }: { src: string; width: number }) {
  return src.startsWith("http") ? cdnImage(src, width) : src;
}
