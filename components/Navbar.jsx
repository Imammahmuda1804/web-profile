"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { FiMenu, FiMoon, FiSun, FiX } from "react-icons/fi";
import { localizedPath } from "@/lib/portfolioRoutes.mjs";

function themeSubscribe(callback) {
  window.addEventListener("portfolio:theme", callback);
  return () => window.removeEventListener("portfolio:theme", callback);
}
const getTheme = () => document.documentElement.dataset.portfolioTheme !== "dark";
const controls = "editorial-nav-control";

export default function Navbar({ lang, name, path, t }) {
  const light = useSyncExternalStore(themeSubscribe, getTheme, () => false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const home = localizedPath("/", lang);
  const links = [
    ["portofolio", t.nav.portfolio], ["certifications", t.achievements.certTitle], ["about", t.nav.about],
    ["experience", t.nav.experience], ["connect", t.nav.contact],
  ];

  useEffect(() => {
    if (path !== "/") return;
    const sections = [...document.querySelectorAll("main section[id]")];
    let frame;
    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const marker = Math.min(180, window.innerHeight / 4);
        const visible = sections.filter((section) => section.getBoundingClientRect().top <= marker).at(-1);
        const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8;
        const anchor = visible?.id || "home";
        const section = ["project-index", "approach"].includes(anchor) ? "portofolio" : anchor === "skills" ? "about" : anchor;
        setActive(bottom ? "connect" : section);
      });
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [path]);

  function toggleTheme() {
    const root = document.documentElement;
    const next = light ? "dark" : "light";
    root.classList.toggle("light", !light);
    root.dataset.portfolioTheme = next;
    try { localStorage.setItem("theme", next); } catch {}
    window.dispatchEvent(new Event("portfolio:theme"));
  }

  function renderLinks() {
    return links.map(([id, label]) => (
      <Link key={id} href={path === "/" ? `#${id}` : `${home}#${id}`}
        aria-current={path === "/" && active === id ? "location" : undefined}
        className="editorial-nav-link"
        onClick={() => setOpen(false)}>{label}</Link>
    ));
  }

  return (
    <header className="editorial-nav"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          document.getElementById("mobile-menu-control")?.focus();
        }
      }}>
      <a className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-2 focus:z-10 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-fg" href="#main-content">
        {t.skipToContent}
      </a>
      <nav aria-label={lang === "en" ? "Main navigation" : "Navigasi utama"}
        className="editorial-wrap editorial-nav-inner">
        <Link href={home} className="editorial-wordmark">
          <span aria-hidden="true">{name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("")}</span>{name}
        </Link>
        <div className="editorial-nav-links hidden lg:flex">{renderLinks()}</div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <a href={localizedPath(path, lang === "en" ? "id" : "en")}
            hrefLang={lang === "en" ? "id" : "en"}
            aria-label={lang === "en" ? "ID · Beralih ke Bahasa Indonesia" : "EN · Switch to English"}
            className={controls}>{lang === "en" ? "ID" : "EN"}</a>
          <button type="button" onClick={toggleTheme} className={controls}
            aria-label={light ? t.themeToggle.toDark : t.themeToggle.toLight}>
            {light ? <FiMoon aria-hidden="true" /> : <FiSun aria-hidden="true" />}
          </button>
          <button type="button" id="mobile-menu-control" onClick={() => setOpen(!open)}
            className={`${controls} lg:hidden`} aria-controls="mobile-navigation" aria-expanded={open}
            aria-label={lang === "en" ? (open ? "Close menu" : "Open menu") : (open ? "Tutup menu" : "Buka menu")}>
            {open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
          </button>
        </div>
      </nav>
      <div id="mobile-navigation" hidden={!open} className="editorial-mobile-navigation lg:hidden">
        {renderLinks()}
      </div>
    </header>
  );
}
