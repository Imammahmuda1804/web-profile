"use client";

import { useRef, useState } from "react";
import { FiMinus, FiPlus } from "react-icons/fi";

const maxZoom = 3;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const center = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

export default function CertificateZoom({ children, labels }) {
  const viewport = useRef(null);
  const contacts = useRef(new Map());
  const scale = useRef(1);
  const [zoom, setZoom] = useState(1);

  function resize(next, before, after = before) {
    const node = viewport.current;
    const value = Math.min(maxZoom, Math.max(1, next));
    const box = node.getBoundingClientRect();
    const start = before || { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    const end = after || start;
    const ratio = value / scale.current;
    const left = (node.scrollLeft + start.x - box.left) * ratio - (end.x - box.left);
    const top = (node.scrollTop + start.y - box.top) * ratio - (end.y - box.top);
    node.style.setProperty("--certificate-zoom", value);
    node.scrollLeft = left;
    node.scrollTop = top;
    scale.current = value;
    setZoom(value);
  }

  function start(event) {
    if ((event.pointerType === "mouse" && (event.button !== 0 || scale.current === 1)) || contacts.current.size >= 2) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    contacts.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }

  function move(event) {
    const points = contacts.current;
    const previous = points.get(event.pointerId);
    if (!previous) return;
    const next = { x: event.clientX, y: event.clientY };
    points.set(event.pointerId, next);
    if (points.size === 2) {
      const other = Array.from(points.entries()).find(([id]) => id !== event.pointerId)[1];
      const ratio = distance(next, other) / Math.max(1, distance(previous, other));
      resize(scale.current * ratio, center(previous, other), center(next, other));
    } else if (scale.current > 1) {
      viewport.current.scrollLeft += previous.x - next.x;
      viewport.current.scrollTop += previous.y - next.y;
    }
  }

  function end(event) { contacts.current.delete(event.pointerId); }

  return <>
    <div className="certificate-zoom-controls" role="group" aria-label={labels.zoom}>
      <button type="button" className="certificate-icon-button" aria-label={labels.zoomOut} disabled={zoom === 1}
        onClick={() => resize(zoom - .5)}><FiMinus aria-hidden="true" /></button>
      <button type="button" className="certificate-zoom-reset" aria-label={Math.round(zoom * 100)+"% · "+labels.zoomReset} onClick={() => resize(1)}>
        {Math.round(zoom * 100)}%
      </button>
      <button type="button" className="certificate-icon-button" aria-label={labels.zoomIn} disabled={zoom === maxZoom}
        onClick={() => resize(zoom + .5)}><FiPlus aria-hidden="true" /></button>
    </div>
    <div className="certificate-zoom-viewport" ref={viewport} data-zoomed={zoom > 1}
      role="region" aria-label={labels.zoom+" "+Math.round(zoom*100)+"%"} tabIndex={zoom>1?0:undefined}
      onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
      <div className="certificate-zoom-sheet">{children}</div>
    </div>
  </>;
}
