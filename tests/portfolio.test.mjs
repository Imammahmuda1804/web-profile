import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { defaultPortfolioData } from "../data/portfolio.js";
import { isPortfolioImage } from "../lib/portfolioImages.mjs";
import { defaultPortrait, portraitEdition, portraits } from "../lib/portfolioPortraits.mjs";
import { localizedPath, metadataFor, projectSlug } from "../lib/portfolioRoutes.mjs";
import { mergePortfolio, revisionSchema, validatePortfolio } from "../lib/portfolioSchema.mjs";
import { defaultFeaturedProjectSlugs, featuredProjects } from "../lib/featuredProjects.mjs";

test("defaults satisfy the write schema and expose working role CV files", () => {
  assert.equal(validatePortfolio(defaultPortfolioData).success, true);
  const { cvRoles, cvPath } = defaultPortfolioData.profile;
  assert.ok(existsSync(`public${cvPath}`));
  assert.equal(cvRoles.filter((role) => role.available).length, 5);
  for (const { path } of cvRoles) assert.ok(existsSync(`public${path}`));
});

test("an intentionally empty collection stays empty", () => {
  const result = mergePortfolio(defaultPortfolioData, { projects: [], socialLinks: [] });
  assert.deepEqual(result.projects, []);
  assert.deepEqual(result.socialLinks, []);
  assert.deepEqual(result.education, defaultPortfolioData.education);
});

test("legacy content retains the featured defaults and an explicit empty selection stays empty", () => {
  const legacy = validatePortfolio(defaultPortfolioData);
  assert.equal(legacy.success, true);
  assert.deepEqual(legacy.data.featuredProjectSlugs, defaultFeaturedProjectSlugs);
  const empty = mergePortfolio(defaultPortfolioData, { featuredProjectSlugs: [] });
  assert.deepEqual(validatePortfolio(empty).data.featuredProjectSlugs, []);
  assert.deepEqual(featuredProjects(empty.projects, empty.featuredProjectSlugs), []);
});

test("featured selections follow the saved order and drop references to deleted projects on read", () => {
  const order = ["kpr-housing-platform", "tourism-bi-platform"];
  const saved = validatePortfolio({ ...defaultPortfolioData, featuredProjectSlugs: order });
  assert.equal(saved.success, true);
  assert.deepEqual(featuredProjects(saved.data.projects, saved.data.featuredProjectSlugs).map(({ slug }) => slug), order);
  const stored = mergePortfolio(defaultPortfolioData, {
    projects: defaultPortfolioData.projects.filter(({ slug }) => slug !== order[0]), featuredProjectSlugs: [...order, order[1]],
  });
  assert.deepEqual(stored.featuredProjectSlugs, [order[1]]);
  assert.equal(validatePortfolio({ ...defaultPortfolioData, featuredProjectSlugs: ["missing-project"] }).success, false);
  assert.equal(validatePortfolio({ ...defaultPortfolioData, featuredProjectSlugs: [order[0], order[0]] }).success, false);
});

test("the new portrait replaces earlier profile photos and project screenshots", () => {
  const legacy = mergePortfolio(defaultPortfolioData, {
    profile: { photo: "/images/foto-profil.webp" },
    projects: [{ id: 5, images: ["/images/proyek-1.webp", "/images/proyek-2.webp"] }],
  });
  assert.equal(legacy.profile.photo, defaultPortrait);
  for (const { src } of portraits) assert.ok(existsSync(`public${src}`));
  assert.deepEqual(legacy.projects[0].images, ["/images/proyek-2.webp"]);

  const uploaded = mergePortfolio(defaultPortfolioData, {
    profile: { photo: "/images/portraits/custom.webp", photoEdition: portraitEdition },
  });
  assert.equal(uploaded.profile.photo, "/images/portraits/custom.webp");
});

test("a legacy portfolio gets stable project URLs and updated role links", () => {
  const result = mergePortfolio(defaultPortfolioData, {
    profile: { cvPath: "/cv-imam-mahmuda.pdf", cvRoles: [{ id: "system-analyst", available: false }],
      about: "A stored custom summary" },
    projects: [{ id: 1, title: "Stored title", images: ["/placeholders/final-project-bi.svg"] },
      { id: 47, title: "CMS project", images: ["/images/proyek-2.webp"] }],
    achievements: [{ id: 1, institution: "Universitas Padjadjaran", period: "Februari 2024 – Mei 2024" }],
  });
  assert.equal(result.profile.about, "A stored custom summary");
  assert.equal(result.profile.cvPath, defaultPortfolioData.profile.cvPath);
  assert.equal(result.profile.cvRoles.length, 5);
  assert.equal(result.achievements[0].period, "Februari 2024 – Juni 2024");
  assert.equal(result.projects[0].title, "Stored title");
  assert.equal(result.projects[0].slug, "tourism-bi-platform");
  assert.deepEqual(result.projects[0].images, []);
  assert.equal(result.projects[1].slug, projectSlug({ id: 47 }));
  assert.equal(validatePortfolio(result).success, true);
});

test("validation rejects bad rows, conflicting slugs, and images outside the approved sources", () => {
  const data = structuredClone(defaultPortfolioData);
  data.projects[1].slug = data.projects[0].slug;
  assert.equal(validatePortfolio(data).success, false);
  data.projects[1].slug = "unique-project";
  data.projects[0].images = ["https://example.org/unknown.png"];
  assert.equal(validatePortfolio(data).success, false);
  data.projects[0].images = ["/images/proyek-2.webp"];
  assert.equal(validatePortfolio(data).success, true);
  assert.equal(validatePortfolio({ profile: { name: "Test" } }).success, false);
  assert.equal(isPortfolioImage("//example.org/unknown.png"), false);
  assert.equal(isPortfolioImage("/assets/../image.png"), false);
  assert.equal(revisionSchema.safeParse(null).success, true);
  assert.equal(revisionSchema.safeParse("yesterday").success, false);
});

test("a project has a canonical URL and ID and EN equivalents", () => {
  const path = "/projects/example";
  assert.equal(localizedPath("/", "en"), "/en");
  const metadata = metadataFor({ lang: "en", path, title: "Project", description: "Story" });
  assert.equal(metadata.alternates.canonical, "/en/projects/example");
  assert.equal(metadata.alternates.languages.id, path);
  assert.equal(metadata.openGraph.title, "Project");
});
