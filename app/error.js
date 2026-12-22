"use client";
import {usePathname} from "next/navigation";
import {summaryUrl} from "@/lib/portfolioRoutes.mjs";

export default function ErrorPage({reset}){
  const path=usePathname();
  const en=path==="/en" || path.startsWith("/en/");
  return <main className="paper-summary">
    <h1>{en?"The studio couldn’t open":"Studio belum bisa dibuka"}</h1>
    <button onClick={reset}>{en?"Try again":"Coba lagi"}</button>
    <a href={summaryUrl(en?"en":"id")}>{en?"Read summary":"Baca ringkasan"}</a>
  </main>;
}
