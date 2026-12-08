export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://web-portofolio-imam.netlify.app";

export function localizedPath(path, lang) {
  return lang === "en" ? `/en${path === "/" ? "" : path}` : path;
}

export function metadataFor({ lang, path, title, description, image }) {
  const canonical = localizedPath(path, lang);
  const socialTitle = typeof title === "string" ? title : title.absolute;
  return {
    title,
    description,
    alternates: { canonical, languages: { id: path, en: localizedPath(path, "en"), "x-default": path } },
    openGraph: {
      type: "website", url: canonical, title: socialTitle, description,
      locale: lang === "en" ? "en_US" : "id_ID",
      alternateLocale: [lang === "en" ? "id_ID" : "en_US"],
      ...(image ? { images: [image] } : {}),
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, ...(image ? { images: [image] } : {}) },
  };
}

export function projectSlug(entry) {
  return entry.slug || `project-${String(entry.id).toLowerCase()}`;
}

