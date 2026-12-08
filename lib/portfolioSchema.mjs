import { z } from "zod";
import { projectSlug } from "./portfolioRoutes.mjs";
import { isPortfolioImage } from "./portfolioImages.mjs";
import { portraitEdition } from "./portfolioPortraits.mjs";
import { defaultFeaturedProjectSlugs, featuredProjects } from "./featuredProjects.mjs";

const text = z.string().max(12000);
const label = z.string().trim().min(1).max(250);
const optionalText = text.optional();
const list = z.array(text).max(200);
const id = z.union([z.number().int(), label]);
const url = z.string().max(2048).refine((value) => {
  if (value === "") return true;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}, "Gunakan URL http atau https.");
const image = z.string().max(2048).refine((value) => value === "" || isPortfolioImage(value),
  "Gunakan aset lokal atau unggah gambar ke Storage situs.");
const pdf = z.string().max(1024).refine((value) => value === "" || /^\/(?!\/)[\w./-]+\.pdf$/i.test(value) && !value.includes(".."),
  "Gunakan path PDF lokal.");
const slug = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const collection = (schema) => z.array(schema).max(200);
const item = (shape) => z.looseObject({ id, ...shape });
const localized = (...fields) => Object.fromEntries(fields.flatMap((field) => [
  [field, optionalText], [field + "_en", optionalText],
]));
const profile = z.looseObject({
  ...localized("headline", "location", "valueProposition", "about"),
  name: label, email: z.email(), photo: image.optional(), photoEdition: optionalText, cvPath: pdf.optional(),
  roles: list.optional(), focusAreas: list.optional(), focusAreas_en: list.optional(),
  proofChips: list.optional(), proofChips_en: list.optional(),
  cvRoles: collection(item({ label, label_en: optionalText, path: pdf, available: z.boolean().optional() })).optional(),
});
const diagram = z.looseObject({ label, label_en: optionalText, status: optionalText });
const project = item({
  ...localized("title", "description", "summary", "featuredTitle"),
  title: label, slug, images: collection(image), categories: list.optional(), category: optionalText,
  techBadges: list.optional(), techIcons: list.optional(),
  websiteUrl: url.optional(), githubUrl: url.optional(), figmaUrl: url.optional(),
  caseStudy: z.looseObject({
    ...localized("context", "role", "process", "solution", "result"),
    diagrams: collection(diagram).optional(), 
  }).nullish(),
});
const schema = z.object({
  profile,
  education: collection(item({ institution: label, ...localized("major", "faculty", "period"), gpa: optionalText, coursework: list.optional(), coursework_en: list.optional() })),
  achievements: collection(item({ ...localized("title", "period", "description"), institution: optionalText })),
  certifications: collection(item({ ...localized("name", "issuedDate", "validity", "field"), issuer: optionalText, certificateUrl: url.optional(), image: image.optional(), appendixImage: image.optional() })),
  experiences: collection(item({ ...localized("date", "title", "subtitle", "description"), title: label, bullets: list.optional(), bullets_en: list.optional() })),
  skillCategories: collection(item({ ...localized("title"), items: collection(z.looseObject({ name: label, ...localized("note") })) })),
  techStack: collection(item({ name: label, image: image.optional() })),
  socialLinks: collection(item({ name: label, href: url, image: image.optional() })),
  projects: collection(project).refine((projects) => new Set(projects.map((entry) => entry.slug)).size === projects.length,
    "Slug proyek harus unik."),
  featuredProjectSlugs: collection(slug).optional(),
}).refine(({ projects, featuredProjectSlugs }) => featuredProjectSlugs === undefined
  || featuredProjects(projects, featuredProjectSlugs).length === featuredProjectSlugs.length, {
  path: ["featuredProjectSlugs"],
  message: "Gunakan proyek yang masih ada dan pilih setiap proyek sekali.",
}).transform((portfolio) => ({
  ...portfolio,
  featuredProjectSlugs: portfolio.featuredProjectSlugs
    ?? featuredProjects(portfolio.projects, defaultFeaturedProjectSlugs).map(({ slug }) => slug),
}));

export const revisionSchema = z.uuid().nullable();

export function validatePortfolio(value) {
  return schema.safeParse(value);
}

export function mergePortfolio(defaults, remote) {
  if (!remote || typeof remote !== "object") return defaults;
  const result = { profile: { ...defaults.profile, ...remote.profile } };
  if (remote.profile?.photoEdition !== portraitEdition || !isPortfolioImage(result.profile.photo)) {
    result.profile.photo = defaults.profile.photo;
    result.profile.photoEdition = portraitEdition;
  }
  if (result.profile.cvPath === "/cv-imam-mahmuda.pdf") result.profile.cvPath = defaults.profile.cvPath;
  const currentRoles = new Map(defaults.profile.cvRoles.map((role) => [role.id, role]));
  if (Array.isArray(remote.profile?.cvRoles)) {
    const customRoles = remote.profile.cvRoles.filter((role) => role?.available && role.path &&
      role.path !== "/cv-imam-mahmuda.pdf");
    for (const role of customRoles) currentRoles.set(role.id, role);
  }
  result.profile.cvRoles = [...currentRoles.values()];
  for (const key of Object.keys(defaults).filter((key) => key !== "profile")) {
    result[key] = Array.isArray(remote[key]) ? remote[key] : defaults[key];
  }
  result.achievements = result.achievements.map((item) => item.period === "Februari 2024 – Mei 2024" &&
    item.institution === "Universitas Padjadjaran" ? {
      ...item, period: "Februari 2024 – Juni 2024", period_en: "Feb 2024 – Jun 2024",
    } : item);
  result.certifications = result.certifications.map((item) => {
    const certificate = defaults.certifications.find((entry) => entry.name === item.name);
    return certificate ? { ...certificate, ...item, certificateUrl: item.certificateUrl || certificate.certificateUrl } : item;
  });
  result.projects = result.projects.map((entry, index) => {
    const matched = defaults.projects.find((item) => item.id === entry?.id);
    const stored = entry && typeof entry === "object" ? entry : {};
    const fallbackId = `legacy-${index + 1}`;
    const existingImages = Array.isArray(stored.images) ? stored.images : matched?.images || [];
    return {
      ...matched, ...stored, id: stored.id ?? fallbackId,
      slug: stored.slug || matched?.slug || projectSlug({ id: stored.id ?? fallbackId }),
      images: existingImages.filter((src) => Boolean(src) && isPortfolioImage(src) && !src.startsWith("/placeholders/") &&
        !/\/proyek-1\.(?:png|webp)$/i.test(src)),
    };
  });
  const featuredSlugs = Array.isArray(remote.featuredProjectSlugs) ? remote.featuredProjectSlugs : defaultFeaturedProjectSlugs;
  result.featuredProjectSlugs = featuredProjects(result.projects, featuredSlugs).map(({ slug }) => slug);
  return result;
}
