import localFont from "next/font/local";
import { headers } from "next/headers";
import { siteUrl } from "@/lib/portfolioRoutes.mjs";
import "./globals.css";
import "./editorial.css";
import "./cover.css";
import "./workbench.css";
import "./interactions.css";
import "./portfolio-motion.css";
import "./projects.css";
import "./studio.css";
import "./professional.css";
import "./case-study.css";

const inter = localFont({ src: "./fonts/inter-latin.woff2", weight: "100 900", variable: "--font-inter", display: "swap" });
const jakarta = localFont({ src: "./fonts/plus-jakarta-sans-latin.woff2", weight: "200 800", variable: "--font-jakarta", display: "swap" });
const plex = localFont({ src: "./fonts/ibm-plex-mono-latin-500.woff2", weight: "500", variable: "--font-plex", display: "swap" });
const jetbrains = localFont({ src: "./fonts/jetbrains-mono-latin-500.woff2", weight: "500", variable: "--font-editor", display: "swap", preload: false });
const spaceGrotesk = localFont({ src: "./fonts/space-grotesk-latin-700.woff2", weight: "700", variable: "--font-space-grotesk", display: "swap", preload: false });


export const viewport = { themeColor: "#faf9f6" };

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: "Portofolio",
};

// Remove only the whitespace Netlify adds after the charset tag before React hydrates the head.
const themeScript = `(function(){var space=document.head.querySelector('meta[charset]')?.nextSibling;if(space?.nodeType===3&&!space.textContent.trim())space.remove();var root=document.documentElement,t;try{t=localStorage.getItem('theme')}catch{}if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';root.dataset.portfolioTheme=t;root.classList.toggle('light',t==='light')})()`;

export default async function RootLayout({ children }) {
  const portfolioLang = (await headers()).get("x-portfolio-lang");
  return (
    <html lang={portfolioLang === "en" ? "en" : "id"} className={`${inter.variable} ${jakarta.variable} ${spaceGrotesk.variable} ${plex.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
