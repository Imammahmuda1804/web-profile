import localFont from "next/font/local";
import { headers } from "next/headers";
import { siteUrl } from "@/lib/portfolioRoutes.mjs";
import "./globals.css";
import "./editorial.css";
import "./cover.css";
import "./workbench.css";
import "./interactions.css";
import "./portfolio-motion.css";

const inter = localFont({ src: "./fonts/inter-latin.woff2", weight: "100 900", variable: "--font-inter", display: "swap" });
const jakarta = localFont({ src: "./fonts/plus-jakarta-sans-latin.woff2", weight: "200 800", variable: "--font-jakarta", display: "swap" });
const spaceGrotesk = localFont({ src: "./fonts/space-grotesk-latin-700.woff2", weight: "700", variable: "--font-space-grotesk", display: "swap", preload: false });


export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Imam Mahmuda", template: "%s | Imam Mahmuda" },
};

const themeScript = `try{var root=document.documentElement;var t=localStorage.getItem('theme');if(t==='light'||t==='dark')root.dataset.portfolioTheme=t;var light=t==='light'||(!t&&matchMedia('(prefers-color-scheme: light)').matches);root.classList.toggle('light',light)}catch{}`;

export default async function RootLayout({ children }) {
  const portfolioLang = (await headers()).get("x-portfolio-lang");
  return (
    <html lang={portfolioLang === "en" ? "en" : "id"} className={`${inter.variable} ${jakarta.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
