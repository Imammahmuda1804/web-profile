"use client";

import Link from "next/link";
import { useSite } from "@/context/SiteContext";

export default function Footer() {
  const { portfolioData, t } = useSite();
  const { profile } = portfolioData;

  return (
    <footer className="w-full border-t border-border bg-card/40 py-8 px-4 sm:px-6 md:px-8">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-muted">
        <div>
          <p className="font-display font-semibold text-foreground">
            © 2026 {profile.name}. {t.footer.rights}
          </p>
          <p className="text-sm text-muted mt-0.5">
            {t.footer.role} · {profile.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href={`mailto:${profile.email}`}
            className="hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            {profile.email}
          </a>
          <Link
            href="/admin"
            className="text-muted hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            {t.footer.adminLink}
          </Link>
        </div>
      </div>
    </footer>
  );
}
