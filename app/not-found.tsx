import Link from "next/link";
import { Wide } from "@/components/Wide";
import { Ink } from "@/components/Ink";
export default function NotFound() {
  return <div className="head head-soft" style={{ minHeight: "80svh" }}><Wide as="h1" lines={["Off the route"]} max={11} /><p>This page doesn&rsquo;t exist or has moved.</p><Link className="btn" href="/">Back to the start<Ink /></Link></div>;
}
