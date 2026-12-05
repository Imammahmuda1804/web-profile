"use client";

import AnimatedContent from "./AnimatedContent";
import { useSite } from "@/context/SiteContext";

function TimelineItem({ date, title, subtitle, description, bullets }) {
  return (
    <div className="flex flex-col md:flex-row gap-y-2 gap-x-6 md:gap-x-8">
      <div className="md:w-52 text-left md:text-right shrink-0">
        <p className="font-semibold text-accent text-sm sm:text-base">{date}</p>
        <p className="text-sm text-muted mt-0.5">{subtitle}</p>
      </div>

      <div className="relative hidden md:block w-px bg-border" aria-hidden="true">
        <div className="absolute w-3.5 h-3.5 rounded-full bg-accent ring-4 ring-background -left-[6px] top-1.5" />
      </div>

      <div className="grow pb-8 md:pb-10 border-l-2 border-border md:border-l-0 pl-4 md:pl-0 space-y-2.5">
        <h3 className="font-display font-bold text-foreground text-lg sm:text-xl leading-snug">
          {title}
        </h3>
        {Array.isArray(bullets) && bullets.length > 0 ? (
          <ul className="list-disc list-outside ml-4 space-y-1.5 text-sm sm:text-base text-muted leading-relaxed max-w-[65ch]">
            {bullets.map((bullet, i) => (
              <li key={i}>{bullet}</li>
            ))}
          </ul>
        ) : (
          description && (
            <p className="text-sm sm:text-base text-muted leading-relaxed max-w-[65ch]">
              {description}
            </p>
          )
        )}
      </div>
    </div>
  );
}

export default function ExperienceTimeline() {
  const { portfolioData, t } = useSite();
  const experiences = portfolioData.experiences || [];

  return (
    <section id="experience" aria-labelledby="experience-heading" className="relative w-full py-16 md:py-24 px-4 sm:px-6 md:px-8">
      <div className="max-w-5xl mx-auto">
        <AnimatedContent>
          <h2 id="experience-heading" className="font-display text-3xl md:text-4xl font-bold text-foreground mb-10 md:mb-12">
            {t.experience.title}
          </h2>
        </AnimatedContent>

        <div className="space-y-2">
          {experiences.map((exp, index) => (
            <AnimatedContent key={exp.id || index} delay={0.05 * index}>
              <TimelineItem
                date={exp.date}
                title={exp.title}
                subtitle={exp.subtitle}
                description={exp.description}
                bullets={exp.bullets}
              />
            </AnimatedContent>
          ))}
        </div>
      </div>
    </section>
  );
}
