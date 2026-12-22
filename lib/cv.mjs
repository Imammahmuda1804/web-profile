export const maxCvBytes = 4 * 1024 * 1024;
export const cvBucket = "portfolio-cv";
const upload = /^\/api\/cv\/([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.pdf)$/;

export function cvObjectName(path) {
  return typeof path === "string" ? upload.exec(path)?.[1] : undefined;
}

export function isCvPath(path) {
  return typeof path === "string" && (Boolean(cvObjectName(path)) ||
    (/^\/(?!\/|api\/)[\w./-]+\.pdf$/i.test(path) && !path.includes("..")));
}

// In legacy portfolios the primary PDF could exist outside the category list.
export function cvCategories(profile) {
  const rows = [...(profile.cvRoles || [])];
  if (!profile.cvEdition && profile.cvPath) {
    const first = rows.findIndex(row => row.path === profile.cvPath);
    if (first < 0) {
      rows.unshift({ id: "general", label: "CV utama", label_en: "General résumé", path: profile.cvPath, available: true });
    } else {
      const [primary] = rows.splice(first, 1);
      rows.unshift({ ...primary, available: true });
    }
  }
  return rows;
}

export function visibleCvs(profile) {
  return cvCategories(profile).filter(row => row.available && isCvPath(row.path));
}

export function withCvCategories(profile, rows) {
  const cvPath = rows.find(row => row.available && row.path)?.path || "";
  return { ...profile, cvRoles: rows, cvPath, cvEdition: 1 };
}

export function cvDownloadName(name, label) {
  const stem = [name, label].join("-").normalize("NFKD").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").slice(0, 110).replace(/^-|-$/g, "");
  return (stem ? "cv-" + stem : "cv") + ".pdf";
}
