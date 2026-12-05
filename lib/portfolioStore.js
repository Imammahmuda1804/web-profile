// lib/portfolioStore.js
// Supabase-backed store with graceful fallback & schema-safe merge.
import { supabase } from "./supabase";
import { defaultPortfolioData } from "@/data/portfolio";

const ROW_ID = "main";

export function mergeWithDefaults(remote) {
  if (!remote || typeof remote !== "object") return defaultPortfolioData;
  return {
    ...defaultPortfolioData,
    ...remote,
    profile: {
      ...defaultPortfolioData.profile,
      ...(remote.profile || {}),
    },
    education: Array.isArray(remote.education) && remote.education.length > 0
      ? remote.education
      : defaultPortfolioData.education,
    achievements: Array.isArray(remote.achievements) && remote.achievements.length > 0
      ? remote.achievements
      : defaultPortfolioData.achievements,
    certifications: Array.isArray(remote.certifications) && remote.certifications.length > 0
      ? remote.certifications
      : defaultPortfolioData.certifications,
    experiences: Array.isArray(remote.experiences) && remote.experiences.length > 0
      ? remote.experiences
      : defaultPortfolioData.experiences,
    skillCategories: Array.isArray(remote.skillCategories) && remote.skillCategories.length > 0
      ? remote.skillCategories
      : defaultPortfolioData.skillCategories,
    techStack: Array.isArray(remote.techStack) && remote.techStack.length > 0
      ? remote.techStack
      : defaultPortfolioData.techStack,
    socialLinks: Array.isArray(remote.socialLinks) && remote.socialLinks.length > 0
      ? remote.socialLinks
      : defaultPortfolioData.socialLinks,
    projects: Array.isArray(remote.projects) && remote.projects.length > 0
      ? remote.projects
      : defaultPortfolioData.projects,
  };
}

export async function getPortfolioData() {
  try {
    const { data, error } = await supabase
      .from("portfolio_data")
      .select("data")
      .eq("id", ROW_ID)
      .single();

    if (error || !data) return defaultPortfolioData;
    return mergeWithDefaults(data.data);
  } catch {
    return defaultPortfolioData;
  }
}

export async function savePortfolioData(portfolioData) {
  const res = await fetch("/api/admin/portfolio", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(portfolioData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error("Save error:", err.error || res.statusText);
  }
}

export async function resetToDefault() {
  const res = await fetch("/api/admin/portfolio", { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error("Reset error:", err.error || res.statusText);
  }
}

// Image upload to Supabase Storage
export async function uploadImage(file) {
  const ext = file.name.split(".").pop();
  const name = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const path = `uploads/${name}`;

  const { error } = await supabase.storage.from("Foto Porto").upload(path, file);
  if (error) throw error;

  const { data } = supabase.storage.from("Foto Porto").getPublicUrl(path);
  return data.publicUrl;
}

export async function deleteImage(url) {
  if (!url) return;
  const match = url.match(/\/Foto(?:%20| )Porto\/(.+)$/);
  if (!match) return;
  const path = decodeURIComponent(match[1]);
  const { error } = await supabase.storage.from("Foto Porto").remove([path]);
  if (error) console.error("Delete image error:", error);
}
