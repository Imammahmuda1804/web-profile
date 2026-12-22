import Link from "next/link";
import { headers } from "next/headers";

export default async function NotFound() {
  const en = (await headers()).get("x-portfolio-lang") === "en";
  return <main id="main-content" className="mx-auto max-w-xl space-y-4 px-4 py-24">
    <h1 className="font-display text-4xl font-bold">{en ? "Page not found" : "Halaman tidak ditemukan"}</h1>
    <Link className="portfolio-button" href={en ? "/en" : "/"}>{en ? "Back to home" : "Kembali ke beranda"}</Link>
    <Link className="portfolio-button" href={en?"/en?view=summary":"/?view=summary"}>{en?"Read summary":"Baca ringkasan"}</Link>
  </main>;
}
