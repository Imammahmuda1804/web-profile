import { getPublicPortfolio } from "@/lib/server/portfolioRepository";
import { projectSlug, localizedPath, siteUrl } from "@/lib/portfolioRoutes.mjs";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const { projects } = await getPublicPortfolio();
  return ["/", ...projects.map((project) => `/projects/${projectSlug(project)}`)].flatMap((path) => {
    const languages = {
      id: new URL(path, siteUrl).href,
      en: new URL(localizedPath(path, "en"), siteUrl).href,
    };
    return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
  });
}
