"use client";

import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { projectCategories, projectFilters } from "@/lib/projectModel.mjs";
import { featuredProjects } from "@/lib/featuredProjects.mjs";
import SectionTitle from "@/components/portfolio/SectionTitle";
import ProjectCard from "./ProjectCard";

const motionQuery = "(prefers-reduced-motion: no-preference)";
const serverFalse = () => false;
const canAnimate = () => window.matchMedia(motionQuery).matches;
const hasArchiveHash = () => window.location.hash === "#project-index";

function watchMotion(callback) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function watchHash(callback) {
  window.addEventListener("hashchange", callback);
  window.addEventListener("popstate", callback);
  return () => {
    window.removeEventListener("hashchange", callback);
    window.removeEventListener("popstate", callback);
  };
}

export default function ProjectsShowcase({ projects, featuredSlugs, lang, t, modal, title }) {
  const en = lang === "en";
  const animate = useSyncExternalStore(watchMotion, canAnimate, serverFalse);
  const archiveHash = useSyncExternalStore(watchHash, hasArchiveHash, serverFalse);
  const requested = useSearchParams().get("cat");
  const featured = featuredProjects(projects, featuredSlugs).slice(0, 4);
  const filters = [
    ...(featured.length ? [{ key: "featured", count: featured.length, label: en ? "Featured" : "Pilihan" }] : []),
    { key: "all", count: projects.length, label: en ? "All projects" : "Semua proyek" },
    ...projectFilters(projects).map(({ key, count }) => ({ key, count, label: projectCategories[key][lang] })),
  ];
  const current = filters.find(({ key }) => key === requested)?.key || (archiveHash || !featured.length ? "all" : "featured");
  const visible = current === "featured" ? featured : current === "all" ? projects : projects.filter(({ categories }) => categories.includes(current));
  const graphic = current === "graphic-design";
  const filterLabel = en ? "Filter projects by category" : "Filter proyek berdasarkan kategori";

  function select(key) {
    if (key === current) return;
    const { href, hash } = window.location;
    const url = new URL(href);
    if (key === "featured") url.searchParams.delete("cat");
    else url.searchParams.set("cat", key);
    url.hash = key === "featured" ? "portofolio" : "project-index";
    window.history.pushState(null, "", url);
    if (hash !== url.hash) window.dispatchEvent(new HashChangeEvent("hashchange", { oldURL: href, newURL: url.href }));
  }

  return (
    <section id="portofolio" className="project-showcase editorial-section" aria-labelledby="project-showcase-title">
      <div className="editorial-wrap">
        <header id="project-index" className="project-showcase-header">
          <div className="project-showcase-heading"><SectionTitle id="project-showcase-title" reveal>{title}</SectionTitle></div>
        </header>
        {filters.length > 1 && <div className="project-filter-bar" role="group" aria-label={filterLabel}>
          <select aria-label={filterLabel} aria-controls="project-showcase-grid" value={current} onChange={(event) => select(event.target.value)}>
            {filters.map(({ key, label, count }) => <option key={key} value={key}>{label} ({count})</option>)}
          </select>
          {filters.map(({ key, count, label }) => <button type="button" key={key} data-category={key} aria-pressed={current === key}
            aria-controls="project-showcase-grid" onClick={() => select(key)}>{label}<span>{count}</span></button>)}
        </div>}
        <p className="sr-only" role="status">{visible.length} {en ? (visible.length === 1 ? "project" : "projects") : "proyek"}</p>
        {visible.length ? <ul id="project-showcase-grid" className="project-card-grid" data-featured={current === "featured"} data-graphic={graphic} data-count={visible.length}>
          <AnimatePresence initial={false} mode={animate && !graphic ? "popLayout" : "sync"}>
            {visible.map((project, index) => <motion.li key={project.slug} layout={animate && !graphic ? "position" : false}
              initial={animate ? { opacity: .45, y: 8 } : false} animate={{ opacity: 1, y: 0 }} exit={animate ? { opacity: 0 } : undefined}
              transition={{ duration: animate ? .24 : 0, ease: [.23, 1, .32, 1] }}>
              <ProjectCard {...{ project, lang, t, modal }} filter={current} lead={current === "featured" && index === 0} />
            </motion.li>)}
          </AnimatePresence>
        </ul> : <p id="project-showcase-grid" className="editorial-empty">
          {en ? "No projects have been published yet." : "Belum ada proyek yang dipublikasikan."}
        </p>}
      </div>
    </section>
  );
}
