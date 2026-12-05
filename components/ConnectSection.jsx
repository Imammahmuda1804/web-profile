"use client";

import { FaEnvelope, FaLinkedin, FaGithub } from "react-icons/fa6";
import AnimatedContent from "./AnimatedContent";
import { useSite } from "@/context/SiteContext";

export default function ConnectSection() {
  const { portfolioData, t } = useSite();
  const { profile, socialLinks = [] } = portfolioData;

  const linkedin = socialLinks.find((s) => s.name?.toLowerCase().includes("linkedin"))?.href ||
    "https://www.linkedin.com/in/imam-mahmuda-73588b355";
  const github = socialLinks.find((s) => s.name?.toLowerCase().includes("github"))?.href ||
    "https://github.com/Imammahmuda1804";

  const contacts = [
    {
      id: "email",
      label: t.connect.emailLabel,
      value: profile.email,
      href: `mailto:${profile.email}`,
      icon: FaEnvelope,
      external: false,
    },
    {
      id: "linkedin",
      label: t.connect.linkedinLabel,
      value: "linkedin.com/in/imam-mahmuda-73588b355",
      href: linkedin,
      icon: FaLinkedin,
      external: true,
    },
    {
      id: "github",
      label: t.connect.githubLabel,
      value: "github.com/Imammahmuda1804",
      href: github,
      icon: FaGithub,
      external: true,
    },
  ];

  return (
    <section id="connect" aria-labelledby="connect-heading" className="relative w-full py-16 md:py-24 px-4 sm:px-6 md:px-8 border-t border-border/50">
      <div className="max-w-5xl mx-auto">
        <AnimatedContent>
          <h2 id="connect-heading" className="font-display text-3xl md:text-4xl font-bold text-foreground">
            {t.connect.title}
          </h2>
          <p className="text-base md:text-lg text-muted mt-2 mb-10 max-w-[60ch]">
            {t.connect.subtitle}
          </p>
        </AnimatedContent>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {contacts.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.id}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                aria-label={`${t.connect.ariaLabel} ${item.label}: ${item.value}`}
                className="group rounded-2xl border border-border bg-card p-6 flex items-start gap-4 hover:border-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="p-3 rounded-xl bg-accent/10 text-accent shrink-0" aria-hidden="true">
                  <Icon className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-display font-bold text-base text-foreground group-hover:text-accent transition-colors">
                    {item.label}
                  </p>
                  <p className="text-sm text-muted break-all mt-0.5">
                    {item.value}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
