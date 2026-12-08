import localFont from "next/font/local";
import { headers } from "next/headers";
import { siteUrl } from "@/lib/portfolioRoutes.mjs";
import "./globals.css";
import "./editorial.css";
import "./cover.css";
import "./workbench.css";
import "./interactions.css";

const inter = localFont({ src: "./fonts/inter-latin.woff2", weight: "100 900", variable: "--font-inter", display: "swap" });
const jakarta = localFont({ src: "./fonts/plus-jakarta-sans-latin.woff2", weight: "200 800", variable: "--font-jakarta", display: "swap" });
const barlow = localFont({ src: "./fonts/barlow-condensed-latin-700.woff2", weight: "700", variable: "--font-cover", display: "swap" });


export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Imam Mahmuda", template: "%s | Imam Mahmuda" },
};

const themeScript = `try{var t=localStorage.getItem('theme');var light=t==='light'||(!t&&matchMedia('(prefers-color-scheme: light)').matches);document.documentElement.classList.toggle('light',light)}catch{}`;

export default async function RootLayout({ children }) {
  const lang = (await headers()).get("x-portfolio-lang") === "en" ? "en" : "id";
  return (
    <html lang={lang} className={`${inter.variable} ${jakarta.variable} ${barlow.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
