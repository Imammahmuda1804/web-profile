"use client";

import ImageUpload from "./ImageUpload";
import { Field, Records } from "./EditorFields";

const fields = [
  { name: "title", label: "Judul (Indonesia)" }, { name: "title_en", label: "Judul (English)" },
  { name: "description", label: "Deskripsi (Indonesia)", multiline: true },
  { name: "description_en", label: "Deskripsi (English)", multiline: true },
  { name: "websiteUrl", label: "URL website", type: "url" },
  { name: "githubUrl", label: "URL GitHub", type: "url" },
  { name: "figmaUrl", label: "URL Figma", type: "url" },
  { name: "slug", label: "Slug proyek", readOnly: true },
];

function createProject() {
  const id = crypto.randomUUID();
  return { id, slug: `project-${id}`, title: "", description: "", images: [], categories: [], techBadges: [] };
}

const categories = [
  ["system-analysis", "Analisis sistem"], ["web-development", "Pengembangan web"], ["ui-ux", "UI/UX"],
];

export default function ProjectEditor({ projects, onChange, onBusy }) {
  return (
    <Records title="Proyek" rows={projects} fields={fields} onChange={onChange} create={createProject}>
      {(project, update) => {
        const images = project.images || [];
        const selected = project.categories ?? (project.category ? [project.category] : []);
        return (
          <div className="space-y-4">
            <fieldset className="flex flex-wrap gap-3">
              <legend className="mb-2 text-sm font-medium">Kategori</legend>
              {categories.map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={selected.includes(key)} className="accent-accent"
                    onChange={(event) => update({ ...project, categories: event.target.checked
                      ? [...selected, key] : selected.filter((item) => item !== key) })} />
                  {label}
                </label>
              ))}
            </fieldset>
            <Field label="Teknologi, satu per baris" multiline
              value={(project.techBadges || project.techIcons || []).join("\n")}
              onChange={(value) => update({ ...project, techBadges: value.split("\n") })} />
            {images.map((image, index) => (
              <ImageUpload key={index} label={`Gambar proyek ${index + 1}`} value={image} onBusy={onBusy}
                onChange={(value) => update({ ...project, images: images.map((src, position) => position === index ? value : src) })}
                onRemove={() => update({ ...project, images: images.filter((_, position) => position !== index) })} />
            ))}
            <button type="button" className="admin-button" onClick={() => update({ ...project, images: [...images, ""] })}>
              Tambah gambar
            </button>
          </div>
        );
      }}
    </Records>
  );
}
