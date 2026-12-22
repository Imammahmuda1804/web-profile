"use client";

import { useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiMaximize2, FiX } from "react-icons/fi";
import { ProjectImage } from "./ProjectMedia";

const control = "grid size-11 shrink-0 place-items-center rounded-full border border-border bg-background hover:border-accent focus-visible:outline-2 focus-visible:outline-accent";

export default function ProjectGallery({ images, title, t, lang, cover = false, layout }) {
  const dialog = useRef(null);
  const trigger = useRef(null);
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const node = dialog.current;
    return () => { if (node?.open) node.close(); };
  }, []);

  if (!images?.length) return null;
  const items = images.map((item) => typeof item === "string" ? { src: item } : item);

  function move(offset) {
    setIndex((current) => (current + offset + items.length) % items.length);
  }
  function open() {
    setIndex(0);
    setExpanded(true);
    dialog.current?.showModal();
  }
  const preview = lang === "en" ? "View project image" : "Lihat gambar proyek";
  const mosaic = layout === "graphic" || layout === "interface";
  const visible = mosaic ? items.slice(0, 3) : items.slice(0, 1);
  const active = items[index] || items[0];

  return (
    <>
      <button ref={trigger} type="button" className="project-preview relative block w-full aspect-video overflow-hidden bg-card" data-parallax="gallery"
        aria-label={`${preview}: ${title}`} onClick={open}>
        <div className="project-gallery-grid" data-layout={layout} data-count={visible.length}>
          {visible.map((item, position) => <div key={`${item.src}-${position}`}>
            <ProjectImage item={item} lang={lang} sizes={cover ? "(max-width: 920px) 100vw, 896px"
              : "(max-width: 759px) 100vw, (max-width: 1240px) 54vw, 660px"} className="object-cover" />
          </div>)}
        </div>
        <span className="absolute inset-e-2 bottom-2 grid size-10 place-items-center rounded-full border border-border bg-background/90 text-foreground">
          <FiMaximize2 aria-hidden="true" />
        </span>
      </button>
      <dialog ref={dialog} aria-label={`${t.dialogTitle} · ${title}`}
        className="project-dialog m-auto max-h-[95dvh] w-[calc(100%-2rem)] max-w-4xl overflow-auto rounded-xl border border-border bg-card p-3 text-foreground sm:p-4"
        onClose={() => { setExpanded(false); trigger.current?.focus(); }}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close(); }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
          if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
        }}>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold">{title}</p>
            <button type="button" className={control} aria-label={t.close} onClick={() => dialog.current.close()}>
              <FiX aria-hidden="true" />
            </button>
          </div>
          {expanded && <div className="relative aspect-video min-h-40 overflow-hidden rounded-md bg-background">
            <ProjectImage item={active} title={`${title} (${index + 1}/${items.length})`} lang={lang}
              sizes="(max-width: 920px) 100vw, 896px" className="object-contain" />
          </div>}
          {active.description && <p className="text-sm text-muted">{active.description}</p>}
          {items.length > 1 && <div className="flex flex-wrap items-center justify-center gap-2">
            <button type="button" className={control} aria-label={t.prev} onClick={() => move(-1)}><FiChevronLeft aria-hidden="true" /></button>
            <p aria-live="polite" className="text-sm tabular-nums">{index + 1} / {items.length}</p>
            <button type="button" className={control} aria-label={t.next} onClick={() => move(1)}><FiChevronRight aria-hidden="true" /></button>
          </div>}
        </div>
      </dialog>
    </>
  );
}
