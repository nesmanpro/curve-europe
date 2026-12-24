"use client";
import { cdnImage } from "./format";
export default function imageLoader({ src, width }: { src: string; width: number }) {
  return cdnImage(src, width);
}
