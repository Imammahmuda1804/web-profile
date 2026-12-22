import { cvObjectName, isCvPath, withCvCategories } from "./cv.mjs";
import { topics } from "./studioStyles.mjs";
import { collection as studioProps, printKeys, migrateExperiencePhotos } from "./studioCollection.mjs";
import { z } from "zod";
import { projectSlug } from "./portfolioRoutes.mjs";
import { isPortfolioImage } from "./portfolioImages.mjs";
import { portraitEdition } from "./portfolioPortraits.mjs";
import { defaultFeaturedProjectSlugs, featuredProjects } from "./featuredProjects.mjs";
import { migrateProjectContent } from "./legacyProjects.mjs";
import { isFigmaEmbed, projectFocus, sectionTypes, isProjectFile, projectStatuses } from "./projectModel.mjs";
import { correctLegacyContent } from "./legacyContent.mjs";
import { stopIds, migrateStudio, moods, modelNames, skillsByRole } from "./studioTour.mjs";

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
const pdf = z.string().max(1024).refine(value => !value || isCvPath(value), "Pilih berkas PDF dari CMS.");
const slug = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const collection = (schema) => z.array(schema).max(200);
const item = (shape) => z.looseObject({ id, ...shape });
const localized = (...fields) => Object.fromEntries(fields.flatMap((field) => [
  [field, optionalText], [field + "_en", optionalText],
]));
const profile = z.looseObject({
  ...localized("headline", "introLine", "location", "valueProposition", "about"),
  name: label, email: z.email(), photo: image.optional(), photoEdition: optionalText, cvPath: pdf.optional(),
  roles: list.optional(), focusAreas: list.optional(), focusAreas_en: list.optional(),
  proofChips: list.optional(), proofChips_en: list.optional(),
  cvEdition: z.literal(1).optional(),
  cvRoles: collection(item({
    label, label_en: optionalText, ...localized("summary","screen","opening","proofLabel"),
    lead:optionalText, projectOrder:collection(id).optional(), proofImage:image.optional(), proofUrl:url.optional(),
    path_en:pdf.optional(), language:z.enum(["","id","en"]).optional(),
    bytes:z.number().int().nonnegative().optional(), bytes_en:z.number().int().nonnegative().optional(),
    revised:optionalText, revised_en:optionalText,
    focus:z.enum(["","programmer","system-analyst","quality-assurance","it-support","digital-marketing"]).optional(), path: pdf, available: z.boolean().optional(),
    fileName: z.string().max(240).optional(),
  }).refine(row => !row.available || !!row.path, "Unggah PDF untuk kategori CV yang aktif."))
    .refine(rows => new Set(rows.map(row => row.id)).size === rows.length, "ID kategori CV harus unik.").optional(),
}).transform(value => value.cvEdition ? withCvCategories(value, value.cvRoles || []) : value);
const diagram = z.looseObject({ label, label_en: optionalText, status: optionalText });
const videoFile = z.string().max(2048).refine((value) => !value || isProjectFile(value, "video"), "Gunakan URL MP4 atau WebM.");
const captionFile = z.string().max(2048).refine((value) => !value || isProjectFile(value, "captions"), "Gunakan URL transkrip WebVTT.");
const mediaOptions={
  gallery:z.boolean().optional(),projector:z.boolean().optional(),cover:z.boolean().optional(),
  shareImage:image.optional(),shareImage_en:image.optional(),
  ...localized("alt","description","label"),
};
const focus=z.enum(["",...Object.keys(projectFocus)]).optional();
const section=z.object({
  kind:z.enum(Object.keys(sectionTypes)),focus,preferred:z.boolean().optional(),
  ...localized("title","body","source","summary"),
  image:image.optional(),image_en:image.optional(),
  rows:z.array(z.object({...localized("label","value")})).max(50).optional(),
});
const bounds=z.number().min(0).max(100);
const highlight=z.tuple([bounds,bounds,bounds,bounds]).refine(([x,y,w,h])=>
  w>0 && h>0 && x+w<=100 && y+h<=100,"Kotak sorotan harus berada di dalam gambar.");
const projectMedia = z.discriminatedUnion("type", [
  z.looseObject({ type: z.literal("image"), src: image,src_en:image.optional(), ...mediaOptions,demo:z.boolean().optional(),highlight:highlight.optional() }),
  z.looseObject({ type: z.literal("video"), src: videoFile, poster: image.optional(), captions: captionFile.optional(), ...mediaOptions }),
]);
const project = item({
  ...localized("title", "description", "summary", "featuredTitle", "role", "duration", "processSteps"),
  draft:z.boolean().optional(),contentVersion:z.literal(1).optional(),
  sections:z.array(section).max(40).optional(),
  proof:z.object({
    tests:z.tuple([z.number().int().nonnegative(),z.number().int().nonnegative(),z.number().int().nonnegative()]).optional(),
    reviews:z.number().int().positive().optional(),topics:z.number().int().positive().optional(),
    accuracy:z.number().min(0).max(100).optional(),
  }).optional(),
  attachments:z.array(z.object({name:label,name_en:optionalText,
    src:z.string().max(2048).refine(s=>!!cvObjectName(s)||isPortfolioImage(s),"Pilih PDF atau gambar portofolio."),
    role:optionalText})).max(20).optional(),
  title: label, slug, publicSlug:z.union([slug,z.literal("")]).optional(), aliases:z.array(slug).max(12).optional(), images: collection(image), categories: list.optional(), category: optionalText,
  techBadges: list.optional(), techIcons: list.optional(),
  websiteUrl: url.optional(), githubUrl: url.optional(), figmaUrl: url.optional(),
  year: z.union([z.string().regex(/^(?:\d{4})?$/), z.number().int().min(1000).max(9999)]).optional(),
  status: z.enum(["", ...Object.keys(projectStatuses)]).optional(),
  tags: list.optional(),
  media: collection(projectMedia).optional(),
  metrics: collection(z.looseObject({ ...localized("label"),
    value: z.union([z.number().finite(), z.string().regex(/^(?:-?\d+(?:[.,]\d+)?)?$/), z.null()]), unit: optionalText,
  })).optional(),
  links: z.object({ demo: url.optional(), repo: url.optional(), backend: url.optional(), figma: url.optional(),
    figmaEmbed: z.string().max(2048).refine((value) => !value || isFigmaEmbed(value), "Gunakan URL prototipe dari embed.figma.com.").optional(),
  }).optional(),
  caseStudy: z.looseObject({
    ...localized("context", "role", "process", "solution", "result", "testing", "lessons"),
    diagrams: collection(diagram).optional(), 
  }).nullish(),
});
const station = z.enum(stopIds);
const song=z.object({id:z.uuid(),title:z.string().trim().min(1).max(80),artist:z.string().max(100).optional(),cover:image.optional(),enabled:z.boolean().optional()});
const note=z.strictObject({id:z.string().trim().max(500),en:z.string().trim().max(500)});
const studio = z.object({
  afterHours:z.strictObject(Object.fromEntries(Object.keys(topics).map(key=>[key,note.optional()]))).optional(),
  automaticLight:z.boolean().optional(),guidedTour:z.boolean().optional(),
  available:z.boolean().optional(),
  seo:z.object({...localized("title","description"),image:image.optional()}).optional(),
  photos:z.array(z.union([image,z.strictObject({
    src:image,title:optionalText,title_en:optionalText,date:optionalText,location:optionalText,
    description:optionalText,description_en:optionalText,zoom:z.number().min(100).max(300).optional(),
    focusX:z.number().min(0).max(100).optional(),focusY:z.number().min(0).max(100).optional(),
  })])).max(20).optional(),
  exchangePhoto:image.optional(),
  art:z.partialRecord(z.enum(printKeys),image).optional(),
  hiddenProps:z.array(z.enum(Object.keys(studioProps))).max(Object.keys(studioProps).length).optional(),
  playlist:z.array(song).max(50).refine(items=>new Set(items.map(s=>s.id)).size===items.length).optional(),
  mood:z.enum(Object.keys(moods)).optional(),intro:z.boolean().optional(),ambience:z.boolean().optional(),
  travelPhoto:image.optional(),track:z.object({id:z.uuid(),title:z.string().trim().min(1).max(80)}).nullable().optional(),
  assignments:z.record(slug,z.object({
    roles:collection(id), curated:z.boolean().optional(),
    model:z.enum(["",...Object.keys(modelNames)]).optional(),
  })).optional(),
  order: z.array(station).max(stopIds.length).refine(ids=>new Set(ids).size===ids.length, "Posisi objek harus unik."),
  stops: z.partialRecord(station,z.object({
    visible:z.boolean(), inTour:z.boolean().optional(), source:station, side:z.enum(["auto","left","right"]),
    layer:z.enum(["card","archive"]).optional(),animation:z.boolean().optional(),
    zoom:z.number().min(75).max(130), angle:z.number().min(-20).max(20), pitch:z.number().min(-12).max(12),
    title:z.string().max(48), title_en:z.string().max(48), text:z.string().max(260), text_en:z.string().max(260),
  })),
  brightness:z.number().min(65).max(130), light:z.enum(["system","day","night"]),
  duration:z.number().min(350).max(1600), audio:z.boolean(), volume:z.number().min(0).max(100),
  layer:z.enum(["card","archive"]).optional(), musicVolume:z.number().min(0).max(100).optional(),
});

const schema = z.object({
  studio: z.preprocess(migrateStudio,studio).optional(),
  profile,
  education: collection(item({ institution: label, ...localized("major", "faculty", "period"), gpa: optionalText, coursework: list.optional(), coursework_en: list.optional() })),
  achievements: collection(item({ ...localized("title", "period", "description"), institution: optionalText })),
  certifications: collection(item({ ...localized("name", "issuedDate", "validity", "field"), issuer: optionalText, certificateUrl: url.optional(), image: image.optional(), appendixImage: image.optional() })),
  experiences: collection(item({ ...localized("date", "title", "subtitle", "description"), title: label, image: image.optional(), bullets: list.optional(), bullets_en: list.optional() })),
  skillsEdition:z.literal(1).optional(),
  skillCategories: collection(item({ ...localized("title","description","application"),title:label,
    visible:z.boolean().optional(),color:z.string().regex(/^#[a-f0-9]{6}$/i).optional(),
    projectIds:collection(id).optional(),certificateIds:collection(id).optional(),
    items: collection(z.looseObject({ name: label, logoId:id.optional(), ...localized("note") })) })),
  techStack: collection(item({ name: label, image: image.optional() })),
  socialLinks: collection(item({ name: label, href: url, image: image.optional() })),
  projects: collection(project).refine((projects) => new Set(projects.map((entry) => entry.slug)).size === projects.length,
    "Slug proyek harus unik.").refine(projects=>projects.every(p=>!p.publicSlug ||
      projects.every(other=>other===p || ![other.slug,projectSlug(other),String(other.id)].includes(p.publicSlug))),
      "Alamat publik sudah digunakan proyek lain.").refine(projects=>{
        const used=new Set(["tourism-bi-platform","project-1789027087178","ranah-insight","studio-imam",
          ...projects.flatMap(p=>[p.slug,projectSlug(p),String(p.id)])]);
        for(const alias of projects.flatMap(p=>p.aliases || [])){
          if(used.has(alias))return false;
          used.add(alias);
        }
        return true;
      },"Alamat lama harus unik dan berbeda dari alamat proyek yang sudah ada."),
  featuredProjectSlugs: collection(slug).optional(),
}).refine(({ profile, studio }) => {
  const known = new Set([...Object.keys(skillsByRole), ...(profile.cvRoles || []).map(role => role.id)]);
  return Object.values(studio?.assignments || {}).every(a => a.roles.every(role => known.has(role)));
}, { path: ["studio", "assignments"], message: "Pilih kategori CV yang masih ada." })
.refine(({ projects, featuredProjectSlugs }) => featuredProjectSlugs === undefined
  || featuredProjects(projects, featuredProjectSlugs).length === featuredProjectSlugs.length, {
  path: ["featuredProjectSlugs"],
  message: "Gunakan proyek yang masih ada dan pilih setiap proyek sekali.",
}).transform((portfolio) => ({
  ...migrateExperiencePhotos(portfolio),
  featuredProjectSlugs: portfolio.featuredProjectSlugs
    ?? featuredProjects(portfolio.projects, defaultFeaturedProjectSlugs).map(({ slug }) => slug),
}));

export const revisionSchema = z.uuid().nullable();

export const validateProject = value => project.safeParse(value);

export function validatePortfolio(value) {
  const parsed=schema.safeParse(value);
  if(!parsed.success)return parsed;
  const upgraded=migrateProjectContent(parsed.data);
  return upgraded===parsed.data?parsed:schema.safeParse(upgraded);
}

export function mergePortfolio(defaults, remote) {
  if (!remote || typeof remote !== "object") return defaults;
  const result = { profile: { ...defaults.profile, ...remote.profile } };
  if (remote.studio) result.studio = remote.studio;
  if (remote.profile?.photoEdition !== portraitEdition || !isPortfolioImage(result.profile.photo)) {
    result.profile.photo = defaults.profile.photo;
    result.profile.photoEdition = portraitEdition;
  }
  // Once edited in the CV menu, the saved order, hidden rows and deletions are authoritative.
  if (!remote.profile?.cvEdition) {
    if (result.profile.cvPath === "/cv-imam-mahmuda.pdf") result.profile.cvPath = defaults.profile.cvPath;
    const currentRoles = new Map(defaults.profile.cvRoles.map((role) => [role.id, role]));
    if (Array.isArray(remote.profile?.cvRoles)) {
      const customRoles = remote.profile.cvRoles.filter((role) => role?.available && role.path &&
        role.path !== "/cv-imam-mahmuda.pdf");
      for (const role of customRoles) currentRoles.set(role.id, role);
    }
    result.profile.cvRoles = [...currentRoles.values()];
  }
  for (const key of Object.keys(defaults).filter((key) => key !== "profile")) {
    result[key] = Array.isArray(remote[key]) ? remote[key] : defaults[key];
  }
  result.certifications = result.certifications.map((item) => {
    const certificate = defaults.certifications.find((entry) => entry.name === item.name);
    return certificate ? { ...certificate, ...item, certificateUrl: item.certificateUrl || certificate.certificateUrl } : item;
  });
  result.projects = result.projects.map((entry, index) => {
    if(entry?.contentVersion===1)return entry;
    const matched = defaults.projects.find((item) => item.id === entry?.id);
    const stored = entry && typeof entry === "object" ? entry : {};
    const fallbackId = `legacy-${index + 1}`;
    const existingImages = Array.isArray(stored.images) ? stored.images : matched?.images || [];
    return {
      // A new seed may share the ID of an old CMS row. Do not import its
      // version or its media over the original fields before the legacy upgrade.
      ...(matched?.contentVersion ? {title:matched.title} : matched), ...stored, id: stored.id ?? fallbackId,
      slug: stored.slug || matched?.slug || projectSlug({ id: stored.id ?? fallbackId }),
      images: existingImages.filter((src) => Boolean(src) && isPortfolioImage(src) && !src.startsWith("/placeholders/") &&
        !/\/proyek-1\.(?:png|webp)$/i.test(src)),
    };
  });
  correctLegacyContent(result, defaults);
  // Only enrich the original records. Edited or deliberately removed groups stay removed.
  result.skillsEdition=1;
  if(!remote.skillsEdition && result.skillCategories.length) {
    const ranah=result.projects.find(p=>/ranahinsight/i.test(p.websiteUrl || p.links?.demo || ""));
    const site=result.projects.find(p=>/web-profile/.test(p.links?.repo || p.githubUrl || ""));
    const kpr=result.projects.find(p=>p.slug==="kpr-housing-platform");
    const links={analysis:ranah,"data-ai":ranah,tools:site,database:kpr,development:kpr};
    const rows=result.skillCategories.map(row=>!remote.skillCategories && ranah && ["data-ai","analysis"].includes(row.id)?{...row,projectIds:[ranah.id]}:row);
    if(ranah && rows.some(r=>r.id==="analysis") && !rows.some(r=>r.id==="data-ai")){
      const ai=defaults.skillCategories.find(r=>r.id==="data-ai");
      if(ai) rows.splice(3,0,{...ai,projectIds:[ranah.id]});
    }
    result.skillCategories=rows.map(row=>{
      const original=defaults.skillCategories.find(r=>r.id===row.id && r.title===row.title);
      if(!original) return row;
      const match=Object.hasOwn(links,row.id) && links[row.id];
      return {...original,projectIds:match?[match.id]:[],...row};
    });
  }
  const featuredSlugs = Array.isArray(remote.featuredProjectSlugs) ? remote.featuredProjectSlugs : defaultFeaturedProjectSlugs;
  result.featuredProjectSlugs = featuredProjects(result.projects, featuredSlugs).map(({ slug }) => slug);
  return result;
}
