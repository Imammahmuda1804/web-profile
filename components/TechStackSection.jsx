"use client";

import AnimatedContent from "./AnimatedContent";
import { useSite } from "@/context/SiteContext";

export default function TechStackSection() {
  const { portfolioData, t } = useSite();
  const categories = portfolioData.skillCategories || [];

  return (
    <section id="skills" aria-labelledby="skills-heading" className="relative w-full py-16 md:py-24 px-4 sm:px-6 md:px-8 border-t border-border/50 bg-card/20">
      <div className="max-w-7xl mx-auto">
        <AnimatedContent>
          <h2 id="skills-heading" className="font-display text-3xl md:text-4xl font-bold text-foreground">
            {t.skills.title}
          </h2>
          <p className="text-base text-muted mt-2 mb-10 md:mb-12 max-w-[60ch]">
            {t.skills.subtitle}
          </p>
        </AnimatedContent>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-2xl border border-border bg-card p-6 flex flex-col gap-4"
            >
              <h3 className="font-display text-lg font-bold text-accent">
                {cat.title}
              </h3>

              <ul className="flex flex-wrap gap-2">
                {(cat.items || []).map((item, i) => (
                  <li
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background border border-border text-sm font-medium text-foreground"
                  >
                    <span>{item.name}</span>
                    {item.note && (
                      <span className="text-xs text-muted font-normal">
                        ({item.note})
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
