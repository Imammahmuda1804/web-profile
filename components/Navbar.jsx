"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSite } from "@/context/SiteContext";

const SunIcon = () => (
  <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41m14.14-14.14l-1.41 1.41" />
  </svg>
);

const MoonIcon = () => (
  <svg className="w-4 h-4 text-cyan-700" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
  </svg>
);

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const { theme, toggleTheme, lang, toggleLang, t, mounted } = useSite();

  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return;
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin || pathname !== "/") return;
    const sectionIds = ["home", "about", "experience", "portofolio", "skills", "connect"];
    const elements = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target?.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isAdmin, pathname]);

  if (isAdmin) return null;

  const navItems = [
    { id: "home", label: t.nav.home },
    { id: "about", label: t.nav.about },
    { id: "experience", label: t.nav.experience },
    { id: "portofolio", label: t.nav.portfolio },
    { id: "skills", label: t.nav.skills },
    { id: "connect", label: t.nav.contact },
  ];

  const getHref = (id) => (pathname === "/" ? `#${id}` : `/#${id}`);

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-200 ${
        isScrolled
          ? "bg-background/90 backdrop-blur-md py-3.5 border-b border-border shadow-sm"
          : "bg-background/70 backdrop-blur-sm py-4 border-b border-transparent"
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-accent focus:text-accent-fg focus:font-semibold focus:outline-none"
      >
        {t.skipToContent}
      </a>

      <nav className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 flex justify-between items-center" aria-label="Main navigation">
        <Link
          href="/#home"
          className="font-display font-bold text-lg sm:text-xl tracking-tight text-foreground hover:text-accent transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Imam Mahmuda
        </Link>

        {/* Desktop menu & controls */}
        <div className="hidden md:flex items-center gap-x-6">
          <ul className="flex items-center gap-x-6">
            {navItems.map((item) => {
              const isActive = pathname === "/" && activeId === item.id;
              return (
                <li key={item.id}>
                  <Link
                    href={getHref(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`text-sm font-medium transition-colors rounded-md px-1.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      isActive ? "text-accent font-semibold" : "text-muted hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-x-2.5 pl-5 border-l border-border">
            <button
              type="button"
              onClick={toggleLang}
              className="px-3 py-1.5 text-xs font-semibold rounded-full border border-border bg-card hover:border-accent text-foreground transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              aria-label={t.langToggle.aria}
            >
              <span className={lang === "id" ? "text-accent font-bold" : "text-muted"}>ID</span>
              <span className="text-muted mx-1">/</span>
              <span className={lang === "en" ? "text-accent font-bold" : "text-muted"}>EN</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-full border border-border bg-card hover:border-accent transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              aria-label={theme === "dark" ? t.themeToggle.toLight : t.themeToggle.toDark}
            >
              {mounted ? (theme === "dark" ? <SunIcon /> : <MoonIcon />) : <span className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile controls & menu button */}
        <div className="flex items-center gap-x-2 md:hidden">
          <button
            type="button"
            onClick={toggleLang}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-full border border-border bg-card text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label={t.langToggle.aria}
          >
            <span className={lang === "id" ? "text-accent font-bold" : "text-muted"}>ID</span>
            <span className="text-muted mx-0.5">/</span>
            <span className={lang === "en" ? "text-accent font-bold" : "text-muted"}>EN</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-full border border-border bg-card flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label={theme === "dark" ? t.themeToggle.toLight : t.themeToggle.toDark}
          >
            {mounted ? (theme === "dark" ? <SunIcon /> : <MoonIcon />) : <span className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="text-foreground p-2 rounded-lg hover:bg-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label={isOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={isOpen}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              {isOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {isOpen && (
        <div className="md:hidden bg-background/95 backdrop-blur-md border-b border-border px-6 py-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={getHref(item.id)}
              onClick={() => setIsOpen(false)}
              className="block text-foreground hover:text-accent py-2 text-base font-medium transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
