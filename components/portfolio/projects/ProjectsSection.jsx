"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { FiArrowUpRight, FiCode, FiLayers, FiLayout } from "react-icons/fi";
import { projectSlug, localizedPath } from "@/lib/portfolioRoutes.mjs";
import { isPortfolioImage } from "@/lib/portfolioImages.mjs";
import ProjectEvidence, { RanahMetrics } from "./ProjectEvidence";
import ProjectActions from "./ProjectActions";
import ProjectGallery from "./ProjectGallery";
import SectionTitle from "@/components/portfolio/SectionTitle";

const filters = ["all", "system-analysis", "web-development", "ui-ux"];
const icons = { "system-analysis": FiLayers, "web-development": FiCode, "ui-ux": FiLayout };
const categoriesFor = (project) => project.categories?.length ? project.categories : [project.category].filter(Boolean);

function ProjectPreview({ project, t, modal, lang, transition }) {
  const slug = projectSlug(project);
  const images = (project.images || []).filter((src) => isPortfolioImage(src) && !src.startsWith("/placeholders/"));
  const badges = (project.techBadges || project.techIcons || []).filter(Boolean);
  const category = categoriesFor(project)[0];
  const Icon = icons[category] || FiLayers;
  return (
    <motion.article id="project-preview" className="project-preview-panel" aria-labelledby="work-preview-title"
      initial={transition ? { opacity: .62, y: 7 } : false}
      animate={{ opacity: 1, y: 0 }} transition={{ duration: .2, ease: [.23, 1, .32, 1] }}>
      {images.length > 0 && <ProjectGallery images={images} title={project.title} t={modal} lang={lang} />}
      {images.length === 0 && slug === "lms-pt-inovindo" && <ProjectEvidence slug={slug} lang={lang} />}
      <div className="work-preview-copy">
        <p className="work-category"><Icon aria-hidden="true" />{t.filters[category] || (lang === "en" ? "Project" : "Proyek")}</p>
        <h3 id="work-preview-title" data-copy-motion="title">{project.title}</h3>
        <p data-copy-motion="body">{project.summary || project.description}</p>
        {project.isRanah && <RanahMetrics result={project.caseStudy?.result} lang={lang} />}
        {badges.length > 0 && <ul className="editorial-project-tags">
          {badges.slice(0, 5).map((badge, index) => <li key={index}>{badge}</li>)}
        </ul>}
        <div className="editorial-project-actions">
          <Link href={localizedPath("/projects/" + slug, lang)} className="portfolio-button portfolio-primary">
            {t.viewCaseStudy}<FiArrowUpRight aria-hidden="true" />
          </Link>
          <ProjectActions project={project} t={t} />
        </div>
      </div>
    </motion.article>
  );
}

export default function ProjectsSection({ projects, lang, t, modal, spotlight }) {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [transition, setTransition] = useState(false);
  const en = lang === "en";
  const visible = filter === "all" ? projects : projects.filter((project) => categoriesFor(project).includes(filter));
  const active = visible.find((project) => projectSlug(project) === selected) || visible[0];
  const index = active ? projectSlug(active) : null;

  return (
    <section id={spotlight ? "project-index" : "portofolio"} aria-labelledby="projects-heading" className="editorial-section editorial-work">
      <div className="editorial-wrap">
        <div className="editorial-section-header work-header">
          <div>
            <SectionTitle id="projects-heading">{en ? "Project index" : "Indeks proyek"}</SectionTitle>
            <p className="editorial-lede">{en
              ? "Filter by discipline, then select a project to see my role and the tools I used."
              : "Pilih bidang, lalu buka proyek untuk melihat peran saya dan teknologi yang digunakan."}</p>
          </div>
          <div role="group" aria-label={en ? "Project categories" : "Kategori proyek"} className="editorial-filters">
            {filters.map((key) => <button type="button" key={key} aria-pressed={filter === key}
              onClick={(event) => {
                setTransition(event.detail > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
                setFilter(key);
                setSelected(null);
              }} className="editorial-filter">{t.filters[key]}</button>)}
          </div>
        </div>
        {active ? <div className="work-explorer">
          <div className="work-index">
            <div className="work-picker">
              <label htmlFor="project-picker">{en ? "Choose a project" : "Pilih proyek"}</label>
              <select id="project-picker" value={index} onChange={(event) => { setTransition(false); setSelected(event.target.value); }}>
                {visible.map((project) => <option key={project.id} value={projectSlug(project)}>{project.title}</option>)}
              </select>
            </div>
            <div className="work-index-list" role="group" aria-label={en ? "Choose a project" : "Pilih proyek"}>
              {visible.map((project, position) => {
                const slug = projectSlug(project);
                return <button type="button" key={slug} className="work-row" aria-pressed={index === slug}
                  aria-controls="project-preview" onClick={(event) => {
                    setTransition(event.detail > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
                    setSelected(slug);
                  }}>
                  <span className="work-row-number" aria-hidden="true">{String(position + 1).padStart(2, "0")}</span>
                  <span>{project.title}</span>
                  <FiArrowUpRight aria-hidden="true" />
                </button>;
              })}
            </div>
          </div>
          <p className="sr-only" role="status">{active.title}</p>
          <ProjectPreview key={index} project={active} {...{ t, modal, lang, transition }} />
        </div> : <p className="editorial-empty">{en ? "No projects in this category yet." : "Belum ada proyek dalam kategori ini."}</p>}
      </div>
    </section>
  );
}

