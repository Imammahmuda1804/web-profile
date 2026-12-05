"use client";

import AnimatedContent from "./AnimatedContent";
import { useSite } from "@/context/SiteContext";

export default function AchievementsSection() {
  const { portfolioData, t } = useSite();
  const { achievements = [], certifications = [] } = portfolioData;

  return (
    <section aria-labelledby="achievements-heading" className="w-full py-12 md:py-16 px-4 sm:px-6 md:px-8 border-y border-border/50 bg-card/30">
      <div className="max-w-7xl mx-auto space-y-10">
        <div>
          <AnimatedContent>
            <h2 id="achievements-heading" className="font-display text-2xl md:text-3xl font-bold text-foreground mb-6">
              {t.achievements.title}
            </h2>
          </AnimatedContent>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {achievements.map((item) => (
              <div key={item.id} className="rounded-2xl border border-border bg-card p-6 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-accent">{item.period}</span>
                  <span className="text-sm text-muted">{item.institution}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-foreground">{item.title}</h3>
                <p className="text-sm sm:text-base text-muted leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Certifications */}
        {certifications.length > 0 && (
          <div>
            <h3 className="font-display text-xl md:text-2xl font-bold text-foreground mb-4">
              {t.achievements.certTitle}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {certifications.map((cert) => (
                <div key={cert.id} className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between gap-3">
                  <div>
                    <h4 className="font-display text-base sm:text-lg font-bold text-foreground">
                      {cert.name}
                    </h4>
                    <p className="text-sm text-accent font-medium mt-1">{cert.issuer}</p>
                    <p className="text-sm text-muted mt-1">
                      {t.achievements.issuedLabel}: {cert.issuedDate} · {cert.validity}
                    </p>
                  </div>
                  <div>
                    {cert.certificateUrl ? (
                      <a
                        href={cert.certificateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-sm font-semibold text-accent hover:underline"
                      >
                        PDF ↗
                      </a>
                    ) : (
                      <span className="inline-block text-xs sm:text-sm px-3 py-1 rounded-full bg-background border border-border text-muted">
                        {t.achievements.pdfTodo}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-sm text-muted">
          {t.achievements.hardwareNote}
        </p>
      </div>
    </section>
  );
}
