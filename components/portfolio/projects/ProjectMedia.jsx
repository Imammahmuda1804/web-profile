"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { FiImage, FiPlay, FiX } from "react-icons/fi";

export function MediaPlaceholder({ lang, video = false }) {
  const Icon = video ? FiPlay : FiImage;
  return <div className="project-media-placeholder"><Icon aria-hidden="true" />
    <span>{lang === "en" ? "Preview unavailable" : "Pratinjau belum tersedia"}</span>
  </div>;
}

export function ProjectImage({ item, title, lang, sizes, className, cover = false }) {
  const [failed, setFailed] = useState(null);
  if (!item?.src || failed === item.src) return <MediaPlaceholder lang={lang} />;
  return <Image src={item.src} alt={item.alt || title || ""} fill sizes={sizes} className={className}
    loading={cover ? "eager" : "lazy"} fetchPriority={cover ? "high" : "auto"} onError={() => setFailed(item.src)} />;
}

export function ProjectVideoPlayer({ media, title, lang, id }) {
  const description = media.description ? `${id}-description` : undefined;
  return <figure className="project-video-figure">
    <video controls playsInline preload="none" src={media.src} poster={media.poster || undefined}
      aria-label={media.alt || title} aria-describedby={description} crossOrigin={media.captions ? "anonymous" : undefined}>
      {media.captions && <track kind="captions" src={media.captions} srcLang={lang} label={lang === "en" ? "Captions" : "Takarir"} default />}
      <a href={media.src}>{lang === "en" ? "Open video file" : "Buka berkas video"}</a>
    </video>
    {media.description && <figcaption id={description}>{media.description}</figcaption>}
  </figure>;
}

export function ProjectVideoPreview({ media, title, lang, id }) {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const preview = useRef(null);
  const en = lang === "en";

  function stop() {
    if (preview.current) preview.current.pause();
    setPlaying(false);
  }

  return <>
    <button type="button" className="project-video-preview" ref={trigger} aria-label={`${en ? "Play video" : "Putar video"}: ${title}`}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
        preview.current.currentTime = 0;
        preview.current.play().catch(() => {});
      }} onPointerLeave={stop} onClick={() => { stop(); setOpen(true); dialog.current.showModal(); }}>
      {media.poster ? <ProjectImage item={{ src: media.poster, alt: media.alt }} title="" lang={lang} sizes="(max-width: 650px) 92vw, 540px" /> : <MediaPlaceholder lang={lang} video />}
      <video ref={preview} src={media.src} muted playsInline preload="none" aria-hidden="true" data-playing={playing}
        onPlaying={() => setPlaying(true)} onEnded={stop} onTimeUpdate={(event) => {
          if (event.currentTarget.currentTime >= 5 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) stop();
        }} />
      <span className="project-media-play"><FiPlay aria-hidden="true" /></span>
    </button>
    <dialog ref={dialog} className="project-media-dialog" aria-label={media.alt || title}
      onClose={() => { setOpen(false); trigger.current?.focus(); }}>
      <header><strong>{title}</strong><button type="button" className="portfolio-button" onClick={() => dialog.current.close()}
        aria-label={en ? "Close player" : "Tutup pemutar"}><FiX aria-hidden="true" /></button></header>
      {open && <ProjectVideoPlayer media={media} title={title} lang={lang} id={id} />}
    </dialog>
  </>;
}
