import Link from "next/link";

export default function Footer({ profile, t }) {

  return (
    <footer className="w-full border-t border-border bg-card/40 py-8 px-4 sm:px-6 md:px-8">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-muted">
        <div>
          <p className="font-display font-semibold text-foreground">
            © 2026 {profile.name}. {t.rights}
          </p>
          <p className="text-sm text-muted mt-0.5">
            {profile.headline} · {profile.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href={`mailto:${profile.email}`}
            className="[overflow-wrap:anywhere] hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            {profile.email}
          </a>
          <Link
            href="/admin"
            className="text-muted hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            {t.adminLink}
          </Link>
        </div>
      </div>
    </footer>
  );
}
