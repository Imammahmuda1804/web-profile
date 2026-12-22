// Match the old published copy only. New text entered through the CMS takes precedence.
const previousBio = {
  about: "Lulusan Software Engineering (2026) dengan minat kuat pada pengembangan web dan aplikasi mobile full stack. Senang mengubah ide menjadi aplikasi yang dapat digunakan, mempelajari framework dan tools baru, serta menyelesaikan masalah melalui kode yang bersih dan terstruktur dengan baik. Memiliki motivasi untuk bergabung dalam posisi Full Stack Developer guna terus mengembangkan kemampuan, memberikan kontribusi yang berarti, serta belajar bersama tim engineering yang kolaboratif.",
  about_en: "Software Engineering graduate (2026) with a strong interest in full stack web and mobile development. Enjoys turning ideas into working applications, learning new frameworks and tools, and solving problems through clean, well-structured code. Eager to join a Full Stack Developer role where I can keep growing, contribute meaningfully, and learn from a collaborative engineering team.",
};

function correctExchange(entry) {
  if (entry.subtitle !== "Pertukaran Mahasiswa Merdeka Batch 4") return entry;
  const corrected = { ...entry };
  for (const key of ["title", "title_en"]) {
    if (typeof entry[key] === "string") corrected[key] = entry[key].replace("Padjdjaran", "Padjadjaran");
  }
  if (entry.date === "Februari 2024 - May 2024") corrected.date = "Februari 2024 – Juni 2024";
  if (entry.date_en === "February 2024 - May 2024") corrected.date_en = "February 2024 – June 2024";
  return corrected;
}

const previousRoles = {
  "kpr-housing-platform": {
    role: "Full-Stack Web Developer — membangun alur pengajuan, kalkulator simulasi, panel admin, dan integrasi payment gateway.",
    role_en: "Full-Stack Web Developer — built the application workflow, simulation calculator, admin panel, and payment gateway integration.",
  },
  "tourism-bi-platform": {
    role: "System Analyst & Full-Stack Developer — bertanggung jawab atas analisis kebutuhan, pemodelan sistem, pengembangan dashboard web, backend API, aplikasi mobile, dan pengujian.",
    role_en: "System Analyst & Full-Stack Developer — responsible for requirements analysis, system modeling, web dashboard, backend API, mobile app development, and QA testing.",
  },
};

function correctPortfolio(project, thesis) {
  const updated = { ...project };
  if (project.summary === thesis.summary) updated.summary = "Saya membuat situs dwibahasa ini agar perekrut bisa meninjau proyek saya dan mengunduh CV sesuai peran.";
  if (project.summary_en === thesis.summary_en) updated.summary_en = "I built this bilingual site so recruiters can review my projects and download a CV tailored to the role.";
  if (project.featuredTitle === thesis.featuredTitle) delete updated.featuredTitle;
  if (project.featuredTitle_en === thesis.featuredTitle_en) delete updated.featuredTitle_en;
  if (project.category === thesis.category && Array.isArray(project.categories) && project.categories.join() === thesis.categories.join()) {
    updated.category = "web-development";
    updated.categories = ["web-development"];
  }
  for (const key of ["tags", "techBadges"]) {
    if (Array.isArray(project[key]) && project[key].join() === thesis.techBadges.join()) {
      updated[key] = ["Next.js", "React", "Tailwind CSS", "Supabase", "Three.js"];
    }
  }
  return updated;
}

export function correctLegacyContent(result, defaults) {
  const { profile } = result;
  for (const key of ["headline","headline_en"]) {
    if (["Web Developer & Software Engineer","Web Developer & System Analyst"].includes(profile[key])) profile[key]=defaults.profile[key];
  }
  for (const [key, oldText] of Object.entries(previousBio)) {
    if (typeof profile[key] === "string" && profile[key].trim().replace(/\s+/g, " ") === oldText) {
      profile[key] = defaults.profile[key];
    }
  }
  result.experiences = result.experiences.map(correctExchange);
  result.achievements = result.achievements.map((item) => item.period === "Februari 2024 – Mei 2024" &&
    item.institution === "Universitas Padjadjaran" ? {
      ...item, period: "Februari 2024 – Juni 2024", period_en: "Feb 2024 – Jun 2024",
    } : item);

  result.projects = result.projects.map((project) => {
    if (project.contentVersion===1 || !Object.hasOwn(previousRoles, project.slug)) return project;
    const original = defaults.projects.find((p) => p.slug === project.slug);
    if (!original) return project;
    for (const [key, previous] of Object.entries(previousRoles[project.slug])) {
      if (project.caseStudy?.[key] === previous) {
        project.caseStudy = { ...project.caseStudy, [key]: original.caseStudy[key] };
      }
    }
    if (project.slug === "kpr-housing-platform") {
      if (typeof project.description === "string") {
        project.description = project.description.replace(/^plikasi web KPR\b/, "Aplikasi web KPR");
      }
      return project;
    }
    return project.title === "Website Portofolio Pribadi" ? correctPortfolio(project, original) : project;
  });
}
