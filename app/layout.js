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

export const metadata = {
  title: "Imam Mahmuda — Web Developer & System Analyst",
  description:
    "Portfolio Imam Mahmuda, lulusan D4 Teknologi Rekayasa Perangkat Lunak (S.Tr.Kom) Politeknik Negeri Padang. Berpengalaman membangun aplikasi web Laravel & Next.js, analisis sistem (ERD/UML), dan pengujian QA.",
};

const themeScript = `(function(){try{var t=localStorage.getItem('theme');var isLight=t==='light'||(!t&&window.matchMedia('(prefers-color-scheme: light)').matches);if(isLight)document.documentElement.classList.add('light');}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${inter.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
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
