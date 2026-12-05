"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { FaGithub, FaFigma, FaArrowUpRightFromSquare } from "react-icons/fa6";
import { useSite } from "@/context/SiteContext";
import { ImageModal } from "@/components/ProjectsSection";
import Footer from "@/components/Footer";

export default function ProjectCaseStudyPage({ params }) {
  const { portfolioData, t } = useSite();
  const [modalOpen, setModalOpen] = useState(false);

  const projects = portfolioData.projects || [];
  const project = projects.find(
    (p, idx) => p.slug === params.slug || String(p.id) === params.slug || String(idx + 1) === params.slug
  );

  if (!project) {
    notFound();
  }

  const cs = project.caseStudy || {};
  const labels = t.projects.caseStudyLabels;
  const thumb = project.images?.[0];
  const badges = project.techBadges || project.techIcons || [];

  const sections = [
    { key: "context", title: labels.context, body: cs.context || project.description },
    { key: "role", title: labels.role, body: cs.role },
    { key: "process", title: labels.process, body: cs.process },
    { key: "solution", title: labels.solution, body: cs.solution },
    { key: "result", title: labels.result, body: cs.result },
  ].filter((s) => s.body);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <main id="main-content" className="grow pt-28 pb-16 px-4 sm:px-6 md:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <Link
            href="/#portofolio"
            className="inline-flex items-center text-sm font-semibold text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            {t.projects.backToProjects}
          </Link>

          <header className="space-y-4">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground leading-tight">
              {project.title}
            </h1>
            <p className="text-base sm:text-lg text-muted leading-relaxed">
              {project.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {project.websiteUrl && (
                <a
                  href={project.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-accent text-accent-fg font-semibold text-sm px-5 py-2.5 rounded-full hover:opacity-90 transition-opacity"
                >
                  {t.projects.visitWeb}
                  <FaArrowUpRightFromSquare className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
              {project.figmaUrl && (
                <a
                  href={project.figmaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-accent text-accent-fg font-semibold text-sm px-5 py-2.5 rounded-full hover:opacity-90 transition-opacity"
                >
                  <FaFigma className="w-4 h-4" aria-hidden="true" />
                  {t.projects.viewFigma}
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-border bg-card text-foreground font-semibold text-sm px-5 py-2.5 rounded-full hover:border-accent"
                >
                  <FaGithub className="w-4 h-4" aria-hidden="true" />
                  {t.projects.viewGithub}
                </a>
              )}
            </div>
          </header>

          {thumb && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="relative w-full aspect-video rounded-2xl overflow-hidden border border-border bg-slate-900 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              aria-label={`Preview ${project.title}`}
            >
              <Image
                src={thumb}
                alt={project.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </button>
          )}

          {/* Case study sections */}
          <div className="grid grid-cols-1 gap-6">
            {sections.map((sec) => (
              <section key={sec.key} className="rounded-2xl border border-border bg-card p-6 space-y-2">
                <h2 className="font-display text-xl font-bold text-accent">{sec.title}</h2>
                <p className="text-base text-muted leading-relaxed max-w-[65ch]">{sec.body}</p>
              </section>
            ))}
          </div>

          {/* Diagrams / Artifacts */}
          {cs.diagrams?.length > 0 && (
            <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-foreground">{labels.diagrams}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {cs.diagrams.map((diag, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-dashed border-border bg-background p-4 flex items-center justify-between gap-3"
                  >
                    <span className="text-sm font-medium text-foreground">{diag.label}</span>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-card border border-border text-muted shrink-0">
                      {diag.status || "TODO"}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Tech badges */}
          {badges.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">{labels.tech}</h2>
              <div className="flex flex-wrap gap-2">
                {badges.map((b, i) => (
                  <span
                    key={i}
                    className="px-3.5 py-1.5 rounded-full bg-card border border-border text-sm font-medium text-foreground"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />

      {modalOpen && project.images?.length > 0 && (
        <ImageModal
          images={project.images}
          initialIndex={0}
          onClose={() => setModalOpen(false)}
          t={t}
        />
      )}
    </div>
  );
}
