const legacySlug = "tourism-bi-platform";
const demoHost = /^(?:https?:\/\/)(?:www\.)?ranahinsight\.web\.id(?:[/?#]|$)/i;
const demoUrl = (project) => project.links?.demo ?? project.websiteUrl;

export function withRanahPresentation(projects) {
  const legacy = projects.find(({ slug }) => slug === legacySlug);
  const ranah = projects.find(p=>p.slug==="project-1789027087178" || p.slug==="ranah-insight") || projects.find((project) => demoHost.test(demoUrl(project) || ""))
    || (legacy && !demoUrl(legacy) && !(legacy.links?.repo || legacy.githubUrl)?.endsWith("/web-profile") ? legacy : null);
  if (!ranah) return projects;

  // Older CMS rows can retain the thesis study after the project itself has been repurposed.
  const legacyStudy = legacy !== ranah && /IndoBERTweet.*BERTopic/is.test(legacy?.caseStudy?.result || "")
    ? legacy.caseStudy : null;
  const currentStudy = ranah.caseStudy;
  const study = legacyStudy
    ? { ...legacyStudy, ...Object.fromEntries(Object.entries(currentStudy || {}).filter(([, value]) => value)) }
    : currentStudy;

  return projects.map((project) => {
    if (project === ranah) {
      const result = { ...project, isRanah: true, caseStudy: study };
      if (legacyStudy && !project.category && !project.categories?.length) {
        result.category = "system-analysis";
        result.categories = ["system-analysis", "web-development"];
      }
      return result;
    }
    if (project === legacy && legacyStudy) return { ...project, caseStudy: null };
    return project;
  });
}
