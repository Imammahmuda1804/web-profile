import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import Navbar from "@/components/Navbar";
import { SiteProvider } from "@/context/SiteContext";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://web-portofolio-imam.netlify.app";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Imam Mahmuda — Web Developer & System Analyst",
    template: "%s | Imam Mahmuda",
  },
  description:
    "Portfolio Imam Mahmuda, lulusan D4 Teknologi Rekayasa Perangkat Lunak (S.Tr.Kom) Politeknik Negeri Padang (IPK 3.40). Web Developer & System Analyst: Laravel, Next.js, NestJS, ERD/UML, dan pengujian QA.",
  alternates: {
    canonical: "/",
    languages: {
      "id-ID": "/",
      "en-US": "/?lang=en",
    },
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    title: "Imam Mahmuda — Web Developer & System Analyst",
    description:
      "Software Engineering Technology (S.Tr.Kom) graduate building end-to-end Laravel & Next.js web applications, relational database designs, and structured QA testing.",
    siteName: "Imam Mahmuda Portfolio",
    locale: "id_ID",
    alternateLocale: ["en_US"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Imam Mahmuda — Web Developer & System Analyst",
    description:
      "Software Engineering Technology (S.Tr.Kom) graduate — Laravel, Next.js, NestJS, ERD/UML, and QA Testing.",
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Imam Mahmuda",
  jobTitle: "Web Developer & System Analyst",
  email: "mailto:imammahmuda1812@gmail.com",
  url: siteUrl,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Padang",
    addressRegion: "West Sumatra",
    addressCountry: "ID",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Politeknik Negeri Padang",
  },
  sameAs: [
    "https://www.linkedin.com/in/imam-mahmuda-73588b355",
    "https://github.com/Imammahmuda1804",
  ],
};

const themeScript = `(function(){try{var t=localStorage.getItem('theme');var isLight=t==='light'||(!t&&window.matchMedia('(prefers-color-scheme: light)').matches);if(isLight)document.documentElement.classList.add('light');}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${inter.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body className="antialiased">
        <SiteProvider>
          <Navbar />
          {children}
        </SiteProvider>
      </body>
    </html>
  );
}
