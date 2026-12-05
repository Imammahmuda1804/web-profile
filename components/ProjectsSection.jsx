"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { FaGithub, FaFigma, FaArrowUpRightFromSquare } from "react-icons/fa6";
import { useSite } from "@/context/SiteContext";

export function ImageModal({ images, initialIndex, onClose, t }) {
  const [current, setCurrent] = useState(initialIndex);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  const next = useCallback(() => setCurrent((c) => (c + 1) % images.length), [images.length]);
  const prev = useCallback(() => setCurrent((c) => (c - 1 + images.length) % images.length), [images.length]);

  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    closeBtnRef.current?.focus();
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && images.length > 1) next();
      if (e.key === "ArrowLeft" && images.length > 1) prev();
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previousFocusRef.current?.focus?.();
    };
  }, [onClose, next, prev, images.length]);

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.modal.dialogTitle}
    >
      <div
        ref={dialogRef}
        className="relative max-w-4xl w-full mx-auto flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label={t.modal.close}
          className="self-end mb-2 text-white text-2xl hover:text-cyan-300 transition-colors p-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          ✕
        </button>

        <div className="relative w-full h-[70vh] bg-slate-950 rounded-xl overflow-hidden border border-slate-800">
          <Image
            src={images[current]}
            alt={`${t.modal.previewNumber}${current + 1}`}
            fill
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-contain"
          />
        </div>

        {images.length > 1 && (
          <div className="flex items-center justify-center gap-4 mt-4">
            <button
              type="button"
              onClick={prev}
              aria-label={t.modal.prev}
              className="bg-slate-900 hover:bg-slate-800 text-white w-10 h-10 rounded-full flex items-center justify-center text-xl border border-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              ‹
            </button>
            <div className="flex items-center gap-2" role="tablist" aria-label={t.modal.dotsAria}>
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrent(i)}
                  aria-label={`${t.modal.previewNumber}${i + 1}`}
                  aria-selected={i === current}
                  role="tab"
                  className={`w-3 h-3 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    i === current ? "bg-cyan-400 scale-110" : "bg-slate-600 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={next}
              aria-label={t.modal.next}
              className="bg-slate-900 hover:bg-slate-800 text-white w-10 h-10 rounded-full flex items-center justify-center text-xl border border-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              ›
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

const FILTER_KEYS = ["all", "system-analysis", "web-development", "ui-ux"];

export default function ProjectsSection() {
  const { portfolioData, t } = useSite();
  const [filter, setFilter] = useState("all");
  const [modalData, setModalData] = useState(null);

  const list = portfolioData.projects || [];
  const filtered =
    filter === "all"
      ? list
      : list.filter((p) => {
          if (Array.isArray(p.categories)) return p.categories.includes(filter);
          return p.category === filter;
        });

  return (
    <section id="portofolio" aria-labelledby="projects-heading" className="relative w-full py-16 md:py-24 px-4 sm:px-6 md:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-12">
          <div>
            <h2 id="projects-heading" className="font-display text-3xl md:text-4xl font-bold text-foreground">
              {t.projects.title}
            </h2>
            <p className="text-base text-muted mt-2 max-w-[60ch]">
              {t.projects.subtitle}
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label={t.projects.title}>
            {FILTER_KEYS.map((key) => {
              const active = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(key)}
                  className={`px-4 py-2 text-sm font-semibold rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    active
                      ? "bg-accent text-accent-fg border-accent"
                      : "bg-card text-muted border-border hover:border-accent hover:text-foreground"
                  }`}
                >
                  {t.projects.filters[key]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive 1 / 2 / 3 column uniform grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filtered.map((project, index) => {
            const thumb = project.images?.[0];
            const slug = project.slug || String(project.id || index + 1);
            const badges = project.techBadges || project.techIcons || [];

            return (
              <article
                key={project.id || index}
                className="flex flex-col h-full rounded-2xl border border-border bg-card overflow-hidden shadow-sm hover:border-accent/60 transition-colors"
              >
                {/* Unified 16:9 thumbnail */}
                <button
                  type="button"
                  onClick={() => thumb && setModalData({ images: project.images, index: 0 })}
                  className="relative w-full aspect-video bg-slate-900 overflow-hidden group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  aria-label={`Preview ${project.title}`}
                >
                  {thumb ? (
                    <Image
                      src={thumb}
                      alt={project.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm text-muted p-4">
                      {t.projects.placeholderNotice}
                    </div>
                  )}
                </button>

                {/* Card body */}
                <div className="flex flex-col grow p-6 text-left">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-foreground leading-snug mb-2">
                    {project.title}
                  </h3>
                  <p className="text-sm sm:text-base text-muted leading-relaxed grow line-clamp-4">
                    {project.description}
                  </p>

                  {/* Tech badges */}
                  {badges.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {badges.slice(0, 5).map((badge, i) => (
                        <span
                          key={i}
                          className="text-xs px-2.5 py-0.5 rounded-md bg-background border border-border text-muted font-medium"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Unified action row */}
                  <div className="flex flex-wrap items-center gap-2.5 mt-5 pt-4 border-t border-border">
                    <Link
                      href={`/projects/${slug}`}
                      className="inline-flex items-center justify-center bg-accent text-accent-fg font-semibold text-sm px-4 py-2 rounded-full hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      {t.projects.viewCaseStudy}
                    </Link>

                    {project.websiteUrl && (
                      <a
                        href={project.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 border border-border bg-background text-foreground font-medium text-sm px-3.5 py-2 rounded-full hover:border-accent hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        {t.projects.visitWeb}
                        <FaArrowUpRightFromSquare className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}

                    {project.figmaUrl && (
                      <a
                        href={project.figmaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 border border-border bg-background text-foreground font-medium text-sm px-3.5 py-2 rounded-full hover:border-accent hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <FaFigma className="w-3.5 h-3.5" aria-hidden="true" />
                        {t.projects.viewFigma}
                      </a>
                    )}

                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 border border-border bg-background text-foreground font-medium text-sm px-3.5 py-2 rounded-full hover:border-accent hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        aria-label={`GitHub ${project.title}`}
                      >
                        <FaGithub className="w-4 h-4" aria-hidden="true" />
                        {t.projects.viewGithub}
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {modalData && (
        <ImageModal
          images={modalData.images}
          initialIndex={modalData.index}
          onClose={() => setModalData(null)}
          t={t}
        />
      )}
    </section>
  );
}
