"use client";

import { useEffect, useRef, useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";

export default function CopyEmail({ email, lang }) {
  const [status, setStatus] = useState(null);
  const timer = useRef(null);
  const en = lang === "en";
  const label = en ? "Copy email" : "Salin email";

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      setStatus("unavailable");
    }
    timer.current = setTimeout(() => setStatus(null), 3000);
  }

  const feedback = status === "copied" ? (en ? "Email copied" : "Email tersalin")
    : status === "unavailable" ? (en ? "Select the email address and copy it manually." : "Pilih alamat email lalu salin secara manual.") : "";
  const Icon = status === "copied" ? FiCheck : FiCopy;
  return (
    <>
      <button type="button" className="portfolio-button contact-copy" onClick={copy} aria-label={label}>
        <Icon aria-hidden="true" />{status === "copied" ? feedback : label}
      </button>
      <span className={status === "unavailable" ? "contact-feedback" : "sr-only"} role="status">{feedback}</span>
    </>
  );
}

