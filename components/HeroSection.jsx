"use client";

import { useState } from "react";
import Link from "next/link";
import LanyardCanvas from "./LanyardCanvas";
import { useSite } from "@/context/SiteContext";

export default function HeroSection() {
  const { portfolioData, t } = useSite();
  const { profile } = portfolioData;
  const [cvMenuOpen, setCvMenuOpen] = useState(false);

  const chips = profile.proofChips || [];
  const cvRoles = profile.cvRoles || [];

  return (
    <section
      id="home"
      className="relative w-full pt-28 pb-16 md:pt-32 md:pb-24 px-4 sm:px-6 md:px-8 border-b border-border/50"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Immediate above-the-fold recruiter pitch */}
        <div className="lg:col-span-7 text-left space-y-5">
          <p className="text-sm font-semibold tracking-wider uppercase text-accent">
            {t.hero.greeting}
          </p>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.1]">
            {profile.name}
          </h1>

          <p className="font-display text-xl sm:text-2xl font-bold text-accent">
            {profile.headline}
          </p>

          <p className="text-base sm:text-lg text-muted leading-relaxed max-w-[62ch]">
            {profile.valueProposition}
          </p>

          {/* Proof chips */}
          {chips.length > 0 && (
            <ul className="flex flex-wrap gap-2.5 pt-1" aria-label="Key highlights">
              {chips.map((chip, i) => (
                <li
                  key={i}
                  className="px-3 py-1.5 text-sm font-medium rounded-full bg-card border border-border text-foreground"
                >
                  {chip}
                </li>
              ))}
            </ul>
          )}

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-3">
            <Link
              href="#portofolio"
              className="inline-flex items-center justify-center bg-accent text-accent-fg font-semibold text-base px-6 py-3 rounded-full hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {t.hero.viewProjects}
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setCvMenuOpen((prev) => !prev)}
                aria-expanded={cvMenuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center justify-center gap-2 border border-border bg-card text-foreground font-semibold text-base px-6 py-3 rounded-full hover:border-accent transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {t.hero.downloadCv}
                <span aria-hidden="true" className="text-xs">▾</span>
              </button>

              {cvMenuOpen && (
                <div
                  role="menu"
                  className="absolute left-0 mt-2 w-64 rounded-2xl border border-border bg-card shadow-xl p-2 z-30 space-y-1"
                >
                  {cvRoles.map((role) =>
                    role.available ? (
                      <a
                        key={role.id}
                        href={role.path}
                        download
                        role="menuitem"
                        onClick={() => setCvMenuOpen(false)}
                        className="flex items-center justify-between px-3 py-2 text-sm font-medium rounded-xl text-foreground hover:bg-accent/10 hover:text-accent transition-colors"
                      >
                        <span>{role.label}</span>
                        <span className="text-xs text-accent font-semibold">PDF</span>
                      </a>
                    ) : (
                      <div
                        key={role.id}
                        role="menuitem"
                        aria-disabled="true"
                        className="flex items-center justify-between px-3 py-2 text-sm text-muted rounded-xl opacity-75 cursor-not-allowed"
                      >
                        <span>{role.label}</span>
                        <span className="text-xs px-2 py-0.5 rounded bg-background border border-border">
                          {t.about.cvTodoBadge}
                        </span>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>

            <Link
              href="#connect"
              className="inline-flex items-center justify-center border border-accent text-accent font-semibold text-base px-6 py-3 rounded-full hover:bg-accent/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {t.hero.contactMe}
            </Link>
          </div>
        </div>

        {/* Right: 3D ID Card (capable desktop) or Static ID Card fallback */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <LanyardCanvas
            profile={profile}
            badgeText={t.hero.staticCardBadge}
            show3DLabel={t.hero.show3dCard}
            hide3DLabel={t.hero.hide3dCard}
            dragHint={t.hero.dragHint}
          />
        </div>
      </div>
    </section>
  );
}
