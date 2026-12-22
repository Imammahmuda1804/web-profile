import test from "node:test";
import assert from "node:assert/strict";
import { defaultPortfolioData } from "../data/portfolio.js";
import { normalizeProjects, projectFilters, projectFilterQuery } from "../lib/projectModel.mjs";
import { migrateProjectContent } from "../lib/legacyProjects.mjs";
import { validatePortfolio } from "../lib/portfolioSchema.mjs";

test("the portfolio preview follows the repository, never the shared legacy slug", () => {
  const project = { slug: "tourism-bi-platform", githubUrl: "https://github.com/Imammahmuda1804/web-profile" };
  const normalize = (data) => normalizeProjects(migrateProjectContent({projects:[data]}).projects, [], "id")[0];
  assert.deepEqual(normalize(project).media.map(item=>item.src), ["/studio/overview-live.jpg","/studio/overview-still.jpg"]);
  assert.equal(normalize({ ...project, images: ["/images/new.webp"] }).media[0].src, "/images/new.webp");
  assert.equal(normalize({ slug: project.slug, contentVersion:1 }).media.length, 0);
  const thesis = normalize({ ...project, isRanah: true, tags: ["nextjs", "Next.js", "flutter", "API"] });
  assert.deepEqual(thesis.tags, ["Next.js", "Flutter", "API"]);
  assert.equal(thesis.media.filter(item=>item.demo).length,3);
  assert.deepEqual(thesis.media.filter(m=>m.gallery!==false).map(({ src }) => src), ["/images/projects/ranah-insight-comparison.webp"]);
});

test("category links carry only supported filters and never a return URL", () => {
  assert.equal(projectFilterQuery("all"), "?cat=all");
  assert.equal(projectFilterQuery("web-development"), "?cat=web-development");
  for (const value of [undefined, ["qa"], "featured", "constructor", "qa#about", "https://example.com"]) {
    assert.equal(projectFilterQuery(value), "");
  }
});

test("old projects keep their URLs, media and roles in the normalized model", () => {
  const [project] = normalizeProjects([{
    slug: "old-project", title: "Existing project", id: 1, category: "ui-ux",
    description: "Original description", caseStudy: { role: "Designer" },
    images: ["/images/proyek-2.webp", "/placeholders/unused.svg"], figmaUrl: "https://www.figma.com/design/old",
  }], ["old-project"], "en");
  assert.equal(project.slug, "old-project");
  assert.equal(project.featured, true);
  assert.equal(project.template, "interface");
  assert.equal(project.role, "Designer");
  assert.equal(project.summary, "Original description");
  assert.deepEqual(project.media, [{ src: "/images/proyek-2.webp", type: "image" }]);
  assert.equal(project.links.figma, "https://www.figma.com/design/old");
  assert.equal(project.status, null);
});

test("typed media and metrics prefer new values and filters omit unused categories", () => {
  const [project] = normalizeProjects([{
    slug: "verified", category: "qa", categories: ["qa", "web-development"], tags: ["Postman", " Postman "],
    media: [{ type: "video", src: "/preview.webm", description: "Uji", description_en: "Test" }],
    websiteUrl: "https://example.org/old", links: { demo: "" },
    metrics: [{ label: "Cakupan", label_en: "Coverage", value: "93,5", unit: "%" }, { label: "Bugs", value: 0 }, { label: "Unreported", value: null }],
  }], [], "en");
  assert.equal(project.featured, false);
  assert.equal(project.template, "qa");
  assert.deepEqual(project.tags, ["Postman"]);
  assert.equal(project.links.demo, undefined);
  assert.equal(project.media[0].description, "Test");
  assert.deepEqual(project.metrics.map(({ label, value }) => [label, value]), [["Coverage", 93.5], ["Bugs", 0]]);
  assert.deepEqual(projectFilters([project]).map(({ key }) => key), ["web-development", "qa"]);
});

test("project editor validates media protocols and Figma embed origin without changing legacy data", () => {
  const data = structuredClone(defaultPortfolioData);
  const project = data.projects[0];
  project.media = [{ type: "video", src: "/sample.webm", poster: "/images/proyek-2.webp", captions: "/sample.vtt" }];
  project.links = { figmaEmbed: "https://embed.figma.com/proto/example" };
  assert.equal(validatePortfolio(data).success, true);
  project.links.figmaEmbed = "https://embed.figma.com.example.net/proto/example";
  assert.equal(validatePortfolio(data).success, false);
  project.links = {};
  project.media[0].src = "javascript:example.mp4";
  assert.equal(validatePortfolio(data).success, false);
});
