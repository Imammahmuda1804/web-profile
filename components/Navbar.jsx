"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { projectFilterQuery } from "@/lib/projectModel.mjs";
import { FiGlobe, FiMenu, FiMoon, FiSun, FiX } from "react-icons/fi";
import { localizedPath } from "@/lib/portfolioRoutes.mjs";

function themeSubscribe(callback) {
  window.addEventListener("portfolio:theme", callback);
  return () => window.removeEventListener("portfolio:theme", callback);
}
const getTheme = () => document.documentElement.dataset.portfolioTheme !== "dark";
const controls = "editorial-nav-control";

export default function Navbar({ lang, name, path, t, hasExperience, hasSkills }) {
  const light = useSyncExternalStore(themeSubscribe, getTheme, () => false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const home = localizedPath("/", lang);
  const filter = projectFilterQuery(useSearchParams().get("cat"));
  const languagePath = localizedPath(path, lang === "en" ? "id" : "en");
  const links = [
    ["home", "Studio"], ["portofolio", t.nav.portfolio],
    ...(hasSkills ? [["skills", lang === "en" ? "Skills" : "Keahlian"]] : []),
    ["about", t.nav.about], ...(hasExperience ? [["experience", t.nav.experience]] : []),
    ["certifications", t.achievements.certTitle], ["connect", t.nav.contact],
  ];

  useEffect(() => {
    if (path !== "/") return;
    const sections = [...document.querySelectorAll(".studio-copy > section[id]")];
    let frame;
    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const marker = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 80;
        const visible = sections.filter((section) => section.getBoundingClientRect().top <= marker).at(-1);
        const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8;
        const anchor = visible?.id || "home";
        setActive(bottom ? "connect" : anchor);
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

  const activeLink = ({ models:"portofolio", approach:"portofolio", achievements:"experience", cv:"certifications" })[active] || active;
  function renderLinks() {
    return links.map(([id, label]) => (
      <Link key={id} href={path === "/" ? `#${id}` : `${home}${filter}#${id}`}
        aria-current={path === "/" && activeLink === id ? "location" : undefined}
        className="editorial-nav-link"
        onClick={() => setOpen(false)}>{label}</Link>
    ));
  }

  return (
    <header className="editorial-nav"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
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
        <Link href={path === "/" ? "#home" : home} className="editorial-wordmark" onClick={() => setOpen(false)}>
          <svg width="34" height="36" viewBox="0 0 34 36" fill="currentColor" aria-hidden="true">
            <path d="M1 10 8 6v18l8 4.5V36L1 27zM11 4l6-3.5L33 10l-6.5 3.8z"/>
            <path d="m11 8 13 7.5V23l-6-3.5v6.8l-7-4zM27 17l6-3.6V27l-14 8v-6.9l8-4.6z"/>
          </svg>{name}
        </Link>
        <div className="editorial-nav-links hidden lg:flex">{renderLinks()}</div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <a href={languagePath + filter}
            onClick={(event) => {
              const anchor = path === "/" ? active : window.location.hash;
              event.currentTarget.hash = anchor === "portofolio" && filter ? "project-index" : anchor;
            }}
            hrefLang={lang === "en" ? "id" : "en"}
            aria-label={lang === "en" ? "ID · Beralih ke Bahasa Indonesia" : "EN · Switch to English"}
            className={controls}><FiGlobe aria-hidden="true" />{lang === "en" ? "ID" : "EN"}</a>
          <button type="button" data-theme-switch onClick={toggleTheme} className={controls}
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
