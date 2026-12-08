"use client";

import { FiDownload } from "react-icons/fi";

export default function CvLinks({ roles, lang }) {
  return (
    <details className="mt-3 max-w-md text-sm" onKeyDown={(event) => {
      if (event.key !== "Escape" || !event.currentTarget.open) return;
      event.currentTarget.open = false;
      event.currentTarget.querySelector("summary")?.focus();
    }}>
      <summary className="min-h-11 w-fit cursor-pointer rounded py-2.5 font-medium text-muted hover:text-accent focus-visible:outline-2 focus-visible:outline-accent">
        {lang === "en" ? "CVs by role" : "CV berdasarkan peran"}
      </summary>
      <ul className="mt-1 grid grid-cols-1 gap-1 rounded-xl border border-border bg-card p-2 sm:grid-cols-2">
        {roles.map((role) => <li key={role.id}>
          <a href={role.path} download className="flex min-h-11 items-center gap-2 rounded-md px-2 text-foreground hover:text-accent">
            <FiDownload aria-hidden="true" />{role.label}
          </a>
        </li>)}
      </ul>
    </details>
  );
}
