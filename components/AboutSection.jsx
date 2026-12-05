"use client";

import Image from "next/image";
import AnimatedContent from "./AnimatedContent";
import { useSite } from "@/context/SiteContext";

export default function AboutSection() {
  const { portfolioData, t } = useSite();
  const { profile, education } = portfolioData;
  const primaryEdu = education?.[0];

  return (
    <section id="about" aria-labelledby="about-heading" className="relative w-full py-16 md:py-24 px-4 sm:px-6 md:px-8">
      <div className="max-w-7xl mx-auto">
        <AnimatedContent>
          <h2 id="about-heading" className="font-display text-3xl md:text-4xl font-bold text-foreground mb-10 md:mb-12">
            {t.about.title}
          </h2>
        </AnimatedContent>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left column: Photo + Bio (max 65ch, left-aligned) */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row gap-6 md:gap-8 items-start">
            <div className="relative w-44 sm:w-48 aspect-[3/4] shrink-0 rounded-2xl overflow-hidden border border-border bg-gradient-to-b from-slate-200 to-slate-300 shadow-lg">
              <Image
                src={profile.photo || "/images/foto-profil.webp"}
                alt={profile.name}
                fill
                sizes="192px"
                className="object-cover object-top"
              />
            </div>

            <div className="space-y-4 max-w-[65ch]">
              <p className="text-base md:text-lg text-muted leading-relaxed">
                {profile.about}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={profile.cvPath || "/cv-imam-mahmuda.pdf"}
                  download
                  className="inline-flex items-center justify-center bg-accent text-accent-fg font-semibold text-sm sm:text-base px-6 py-2.5 rounded-full hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {t.about.cvButton}
                </a>
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center justify-center border border-accent text-accent font-semibold text-sm sm:text-base px-6 py-2.5 rounded-full hover:bg-accent/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {t.about.contactButton}
                </a>
              </div>
            </div>
          </div>

          {/* Right column: At a Glance card */}
          <div className="lg:col-span-5">
            <AnimatedContent delay={0.08}>
              <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm">
                <h3 className="font-display text-lg font-bold text-accent">
                  {t.about.atAGlance}
                </h3>

                <dl className="space-y-3 text-sm sm:text-base">
                  {primaryEdu && (
                    <div>
                      <dt className="text-sm font-semibold text-foreground">{t.about.educationLabel}</dt>
                      <dd className="text-muted">
                        {primaryEdu.institution} · {primaryEdu.major} ({primaryEdu.period})
                        {primaryEdu.gpa ? ` · ${t.about.gpaLabel} ${primaryEdu.gpa}` : ""}
                      </dd>
                    </div>
                  )}

                  <div>
                    <dt className="text-sm font-semibold text-foreground">{t.about.locationLabel}</dt>
                    <dd className="text-muted">{profile.location}</dd>
                  </div>

                  <div>
                    <dt className="text-sm font-semibold text-foreground">{t.about.targetRolesLabel}</dt>
                    <dd className="text-muted">{t.about.targetRolesValue}</dd>
                  </div>

                  {profile.focusAreas?.length > 0 && (
                    <div>
                      <dt className="text-sm font-semibold text-foreground mb-1">{t.about.focusLabel}</dt>
                      <dd>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted">
                          {profile.focusAreas.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  )}

                  {primaryEdu?.coursework?.length > 0 && (
                    <div className="pt-2 border-t border-border">
                      <dt className="text-sm font-semibold text-foreground mb-1.5">{t.about.courseworkLabel}</dt>
                      <dd className="flex flex-wrap gap-1.5">
                        {primaryEdu.coursework.map((cw, i) => (
                          <span
                            key={i}
                            className="text-xs sm:text-sm px-2.5 py-1 rounded-md bg-background border border-border text-muted"
                          >
                            {cw}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </AnimatedContent>
          </div>
        </div>
      </div>
    </section>
  );
}
