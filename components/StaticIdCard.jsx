"use client";

import Image from "next/image";

export default function StaticIdCard({ profile, badgeText, onEnable3D, show3DToggle }) {
  return (
    <div className="relative w-full max-w-[320px] mx-auto">
      {/* Lanyard strap visual */}
      <div className="mx-auto w-10 h-7 bg-gradient-to-b from-cyan-500/40 to-border rounded-t-md border-x border-t border-border" aria-hidden="true" />
      <div className="mx-auto w-5 h-3 bg-card border border-border rounded-sm -mt-0.5 mb-0.5" aria-hidden="true" />

      {/* ID Card body */}
      <div className="rounded-2xl border border-border bg-card shadow-xl overflow-hidden transition-transform duration-300 hover:-translate-y-1">
        <div className="px-5 py-3 bg-accent/10 border-b border-border flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">
            ID · 2026
          </span>
          <span className="text-xs font-medium text-muted">S.Tr.Kom</span>
        </div>

        <div className="p-5 flex flex-col items-center text-center">
          <div className="relative w-28 h-36 rounded-xl overflow-hidden border border-border bg-gradient-to-b from-slate-200 to-slate-300 mb-4 shadow-inner">
            <Image
              src={profile.photo || "/images/foto-profil.webp"}
              alt={profile.name}
              fill
              sizes="112px"
              priority
              className="object-cover object-top"
            />
          </div>

          <h2 className="font-display text-xl font-bold text-foreground">
            {profile.name}
          </h2>
          <p className="text-sm font-semibold text-accent mt-0.5">
            {profile.headline}
          </p>
          <p className="text-xs text-muted mt-1">
            Politeknik Negeri Padang · {profile.location}
          </p>

          <div className="mt-4 w-full pt-3 border-t border-border flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-muted font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
              {badgeText}
            </span>
          </div>
        </div>
      </div>

      {show3DToggle && onEnable3D && (
        <div className="mt-3 text-center">
          <button
            type="button"
            onClick={onEnable3D}
            className="text-xs font-medium text-accent hover:underline cursor-pointer px-2 py-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {show3DToggle}
          </button>
        </div>
      )}
    </div>
  );
}
