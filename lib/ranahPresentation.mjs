const legacySlug = "tourism-bi-platform";
const demoHost = /^(?:https?:\/\/)(?:www\.)?ranahinsight\.web\.id(?:[/?#]|$)/i;

export function withRanahPresentation(projects) {
  const legacy = projects.find(({ slug }) => slug === legacySlug);
  const ranah = projects.find(({ websiteUrl }) => demoHost.test(websiteUrl || ""))
    || (legacy && !legacy.websiteUrl ? legacy : null);
  if (!ranah) return projects;

  // Older CMS rows can retain the thesis study after the project itself has been repurposed.
  const legacyStudy = legacy !== ranah && /IndoBERTweet.*BERTopic/is.test(legacy?.caseStudy?.result || "")
    ? legacy.caseStudy : null;
  const currentStudy = ranah.caseStudy;
  const study = legacyStudy
    ? { ...legacyStudy, ...Object.fromEntries(Object.entries(currentStudy || {}).filter(([, value]) => value)) }
    : currentStudy;

  return projects.map((project) => {
    if (project === ranah) return { ...project, isRanah: true, caseStudy: study };
    if (project === legacy && legacyStudy) return { ...project, caseStudy: null };
    return project;
  });
}
