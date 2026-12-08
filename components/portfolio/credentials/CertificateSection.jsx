"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiAward, FiMaximize2, FiX } from "react-icons/fi";
import { adjacentCertificate, certificateField, certificateFields, certificateSheets, swipeStep } from "@/lib/certificateDeck.mjs";
import { isPortfolioImage } from "@/lib/portfolioImages.mjs";
import SectionTitle from "@/components/portfolio/SectionTitle";
import usePrefersReducedMotion from "@/components/portfolio/usePrefersReducedMotion";
import CertificateZoom from "./CertificateZoom";

const copy = {
  id: {
    title: "Sertifikasi", all: "Semua", filter: "Filter bidang sertifikat", other: "Lainnya",
    previous: "Lembar sebelumnya", next: "Lembar berikutnya", preview: "Perbesar sertifikat",
    official: "Lihat dokumen resmi", close: "Tutup pratinjau", issued: "Diterbitkan", validity: "Masa berlaku",
    empty: "Belum ada sertifikat yang dipublikasikan.", stage: "Tumpukan sertifikat",
    drag: "Geser kartu atau gunakan tombol panah", document: "Pratinjau sertifikat", appendix: "Lampiran unit kompetensi",
    zoom: "Pembesaran dokumen", zoomIn: "Perbesar dokumen", zoomOut: "Perkecil dokumen", zoomReset: "Atur ulang pembesaran",
  },
  en: {
    title: "Credentials", all: "All fields", filter: "Filter credentials by field", other: "Other",
    previous: "Previous sheet", next: "Next sheet", preview: "Enlarge certificate",
    official: "View official document", close: "Close preview", issued: "Issued", validity: "Validity",
    empty: "No certificates have been published yet.", stage: "Certificate stack",
    drag: "Swipe a card or use the arrow buttons", document: "Certificate preview", appendix: "Competency units appendix",
    zoom: "Document zoom", zoomIn: "Zoom in", zoomOut: "Zoom out", zoomReset: "Reset zoom",
  },
};

function Paper({ credential, image, label, enlarged = false }) {
  if (!isPortfolioImage(image)) {
    return <div className="certificate-document-fallback">
      <FiAward aria-hidden="true" />
      <p>{credential.name}</p>
      <span>{credential.issuer}</span>
    </div>;
  }
  return <Image src={image} alt={`${label}: ${credential.name}`} fill
    sizes={enlarged ? "(max-width: 700px) 86vw, 680px" : "(max-width: 768px) 70vw, 430px"}
    className="certificate-image" draggable={false} />;
}

function CertificateDeck({ certificates, labels }) {
  const [index, setIndex] = useState(0);
  const stage = useRef(null);
  const dialog = useRef(null);
  const dialogPaper = useRef(null);
  const front = useRef(null);
  const trigger = useRef(null);
  const animation = useRef(null);
  const viewerAnimation = useRef(null);
  const animateViewer = useRef(false);
  const closing = useRef(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const displacement = useMotionValue(0);
  const tilt = useTransform(displacement, [-235, 0, 235], [-10, 0, 10]);
  const reduced = usePrefersReducedMotion();
  const sheets = certificateSheets(certificates);
  const count = sheets.length;
  const activeIndex = index % count;
  const { credential, image, appendix } = sheets[activeIndex];
  const nextSheet = sheets[adjacentCertificate(activeIndex, 1, count)];
  const label = appendix ? labels.appendix : labels.document;
  const canBrowse = count > 1;
  const hasImage = isPortfolioImage(image);

  useEffect(() => () => {
    animation.current?.stop();
    viewerAnimation.current?.cancel();
  }, []);

  function frameFor(from, to) {
    const scale = Math.min(from.width / to.width, from.height / to.height);
    return { transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${scale})`, opacity: .78 };
  }

  function openPreview(event) {
    const modal = dialog.current;
    if (modal.open) return;
    animateViewer.current = event.detail > 0 && !reduced;
    modal.showModal();
    setViewerOpen(true);
    if (!animateViewer.current) return;
    const paper = dialogPaper.current;
    const source = front.current.getBoundingClientRect();
    const destination = paper.getBoundingClientRect();
    viewerAnimation.current = paper.animate([frameFor(source, destination), { transform: "none", opacity: 1 }], {
      duration: 260, easing: "cubic-bezier(.23, 1, .32, 1)",
    });
  }

  function closePreview(instant = false) {
    if (!dialog.current?.open || closing.current) return;
    if (instant || reduced || !animateViewer.current) {
      dialog.current.close();
      return;
    }
    closing.current = true;
    viewerAnimation.current?.cancel();
    const paper = dialogPaper.current;
    const source = front.current.getBoundingClientRect();
    const destination = paper.getBoundingClientRect();
    viewerAnimation.current = paper.animate([{ transform: "none", opacity: 1 }, frameFor(source, destination)], {
      duration: 220, easing: "cubic-bezier(.23, 1, .32, 1)", fill: "forwards",
    });
    viewerAnimation.current.onfinish = () => dialog.current?.close();
  }

  function turn(step) {
    animation.current?.stop();
    displacement.jump(0);
    setIndex((current) => adjacentCertificate(current % count, step, count));
  }

  function release(event, info) {
    const velocity = event.type === "pointercancel" ? 0 : info.velocity.x;
    const step = event.type === "pointercancel" ? 0 : swipeStep(info.offset.x, velocity, stage.current?.clientWidth || 360);
    if (reduced) {
      if (step) turn(step);
      else displacement.jump(0);
      return;
    }
    animation.current?.stop();
    animation.current = animate(displacement, step ? -step * 330 : 0, {
      type: "spring", stiffness: step ? 305 : 420, damping: step ? 34 : 31,
      velocity,
      onComplete: () => { if (step) turn(step); },
    });
  }

  function handleKeys(event) {
    if (!canBrowse || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    turn(event.key === "ArrowRight" ? 1 : -1);
  }

  return (
    <div className="certificate-deck-grid">
      <div className="certificate-info">
        <div className="certificate-record" aria-live="polite" aria-atomic="true">
          <p className="certificate-field">{certificateField(credential, labels.other).label}</p>
          <h3>{credential.name}</h3>
          {credential.issuer && <p className="certificate-issuer">{credential.issuer}</p>}
          {appendix && <p className="certificate-page-name">{labels.appendix}</p>}
          <dl className="certificate-facts">
            {credential.issuedDate && <div><dt>{labels.issued}</dt><dd>{credential.issuedDate}</dd></div>}
            {credential.validity && <div><dt>{labels.validity}</dt><dd>{credential.validity}</dd></div>}
          </dl>
        </div>
        <div className="certificate-actions">
          {hasImage && <button type="button" ref={trigger} className="portfolio-button portfolio-primary"
            onClick={openPreview}><FiMaximize2 aria-hidden="true" />{labels.preview}</button>}
          {credential.certificateUrl && (
            <a href={credential.certificateUrl} target="_blank" rel="noreferrer" className="portfolio-button">
              {labels.official}<FiArrowUpRight aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      <div className="certificate-visual">
        <div ref={stage} className="certificate-stage" aria-label={labels.stage} role="group"
          tabIndex={canBrowse ? 0 : undefined} onKeyDown={handleKeys}>
          <div className="certificate-stacked-sheet certificate-sheet-back" aria-hidden="true" />
          <div className="certificate-stacked-sheet certificate-sheet-middle" aria-hidden="true">
            {canBrowse && isPortfolioImage(nextSheet.image) && <Image src={nextSheet.image} alt="" fill sizes="240px" className="certificate-image" draggable={false} />}
          </div>
          <motion.div ref={front} className="certificate-stacked-sheet certificate-sheet-front"
            data-certificate={credential.id} data-sheet={appendix ? "appendix" : "certificate"} data-draggable={canBrowse}
            drag={canBrowse ? "x" : false}
            style={reduced ? { x: displacement } : { x: displacement, rotate: tilt }}
            dragConstraints={{ left: -240, right: 240 }} dragElastic={.16} dragMomentum={false}
            onPointerDown={() => animation.current?.stop()} onDragEnd={release}>
            <Paper credential={credential} image={image} label={label} />
          </motion.div>
        </div>
        <div className="certificate-controls">
          <span>{canBrowse ? labels.drag : labels.document}</span>
          <div className="certificate-pager">
            <button type="button" className="certificate-icon-button" onClick={() => turn(-1)}
              disabled={!canBrowse} aria-label={labels.previous}><FiArrowLeft aria-hidden="true" /></button>
            <span className="certificate-count">{activeIndex + 1} / {count}</span>
            <button type="button" className="certificate-icon-button" onClick={() => turn(1)}
              disabled={!canBrowse} aria-label={labels.next}><FiArrowRight aria-hidden="true" /></button>
          </div>
        </div>
      </div>

      {hasImage && <dialog ref={dialog} className="certificate-dialog" aria-label={label}
        onClose={() => {
          closing.current = false;
          viewerAnimation.current?.cancel();
          setViewerOpen(false);
          trigger.current?.focus();
        }}
        onCancel={(event) => { event.preventDefault(); closePreview(true); }}
        onClick={(event) => { if (event.target === event.currentTarget) closePreview(); }}>
        <div className="certificate-dialog-inner">
          <div className="certificate-dialog-heading">
            <p>{appendix ? labels.appendix : credential.name}</p>
            <button type="button" className="certificate-icon-button" aria-label={labels.close}
              onClick={(event) => closePreview(event.detail === 0)}><FiX aria-hidden="true" /></button>
          </div>
          <div ref={dialogPaper} className="certificate-dialog-paper">
            {viewerOpen && <CertificateZoom labels={labels}><Paper credential={credential} image={image} label={label} enlarged /></CertificateZoom>}
          </div>
        </div>
      </dialog>}
    </div>
  );
}

export default function CertificateSection({ certificates, lang }) {
  const labels = copy[lang] || copy.id;
  const [filter, setFilter] = useState(null);
  const fields = certificateFields(certificates, labels.other);
  const visible = filter === null ? certificates
    : certificates.filter((certificate) => certificateField(certificate, labels.other).key === filter);
  return (
    <section id="certifications" className="editorial-section editorial-certificates" aria-labelledby="certificates-heading">
      <div className="editorial-wrap">
        <div className="editorial-section-header">
          <SectionTitle id="certificates-heading">{labels.title}</SectionTitle>
          {fields.length > 0 && <div role="group" aria-label={labels.filter} className="editorial-filters">
            <button type="button" aria-pressed={filter === null} className="editorial-filter" onClick={() => setFilter(null)}>
              {labels.all}
            </button>
            {fields.map(([key, label]) => <button key={key} type="button" className="editorial-filter"
              aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>)}
          </div>}
        </div>
        {visible.length ? <CertificateDeck key={filter || ""} certificates={visible} labels={labels} />
          : <p className="editorial-empty">{labels.empty}</p>}
      </div>
    </section>
  );
}
