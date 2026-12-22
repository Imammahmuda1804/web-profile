export const defaultFeaturedProjectSlugs = ["tourism-bi-platform", "lms-pt-inovindo", "grocery-pos-ui-ux"];

export function featuredProjects(projects, slugs = defaultFeaturedProjectSlugs) {
  const bySlug = new Map(projects.map((project) => [project.slug, project]));
  return [...new Set(slugs)].flatMap((slug) => bySlug.has(slug) ? [bySlug.get(slug)] : []);
}
