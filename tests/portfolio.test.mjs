import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { defaultPortfolioData } from "../data/portfolio.js";
import { isPortfolioImage } from "../lib/portfolioImages.mjs";
import { defaultPortrait, portraitEdition, portraits } from "../lib/portfolioPortraits.mjs";
import { localizedPath, metadataFor, projectSlug } from "../lib/portfolioRoutes.mjs";
import { mergePortfolio, revisionSchema, validatePortfolio } from "../lib/portfolioSchema.mjs";
import { defaultFeaturedProjectSlugs, featuredProjects } from "../lib/featuredProjects.mjs";
import { withRanahPresentation } from "../lib/ranahPresentation.mjs";

test("a repurposed portfolio entry keeps its URL and passes thesis evidence to Ranah", () => {
  const thesis = defaultPortfolioData.projects.find(p => p.slug === "tourism-bi-platform");
  const personal = { ...thesis, title: "Website Portofolio Pribadi", websiteUrl: "https://portfolio.example" };
  const ranah = { id: 789, title: "Ranah Insight", websiteUrl: "https://ranahinsight.web.id", images: [] };
  const data = mergePortfolio(defaultPortfolioData, { projects: [personal, ranah] });
  assert.ok(validatePortfolio(data).success);
  const [site, study] = withRanahPresentation(data.projects);
  assert.equal(site.slug, personal.slug);
  assert.match(site.summary, /CV/);
  assert.match(site.summary_en, /recruiters/);
  assert.equal(site.featuredTitle, undefined);
  assert.deepEqual(site.categories, ["web-development"]);
  assert.ok(!site.techBadges.includes("BERTopic"));
  assert.equal(site.caseStudy, null);
  assert.deepEqual(study.caseStudy, thesis.caseStudy);
  assert.deepEqual(study.categories, thesis.categories);
  assert.equal(personal.summary, thesis.summary);
});

test("legacy corrections respect new portfolio copy, technologies and categories", () => {
  const site = { id: 1, title: "Website Portofolio Pribadi", summary: "Profil saya", summary_en: "My profile",
    featuredTitle: "Proyek pilihan", techBadges: ["React"], category: "ui-ux", categories: ["ui-ux"] };
  const [updated] = mergePortfolio(defaultPortfolioData, { projects: [site] }).projects;
  for (const key of Object.keys(site)) assert.deepEqual(updated[key], site[key]);
});

test("only the matching exchange dates and mortgage typo are corrected", () => {
  const entry = { id: 34, title: "Universitas Padjdjaran", title_en: "Padjdjaran University",
    subtitle: "Pertukaran Mahasiswa Merdeka Batch 4", date: "Februari 2024 - May 2024", date_en: "February 2024 - May 2024" };
  const other = { ...entry, id: 35, subtitle: "Program lain" };
  const result = mergePortfolio(defaultPortfolioData, { experiences: [entry, other],
    projects: [{ id: 3, description: "plikasi web KPR dengan simulasi.", caseStudy: { role: "Penguji" } }] });
  assert.deepEqual(result.experiences[0], { ...entry, title: "Universitas Padjadjaran", title_en: "Padjadjaran University",
    date: "Februari 2024 – Juni 2024", date_en: "February 2024 – June 2024" });
  assert.deepEqual(result.experiences[1], other);
  assert.equal(result.projects[0].description, "Aplikasi web KPR dengan simulasi.");
  assert.equal(result.projects[0].caseStudy.role, "Penguji");
});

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
