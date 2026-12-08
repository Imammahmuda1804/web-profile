"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiArrowRight, FiEye, FiEyeOff } from "react-icons/fi";

export default function AdminLoginForm() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const password = new FormData(event.currentTarget).get("password");
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setError(result?.error || "Login gagal. Coba lagi.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Server tidak dapat dijangkau. Coba lagi.");
    } finally {
      setPending(false);
    }
  }

  return <form className="admin-login-form" action="/api/admin/login" method="post" onSubmit={submit} aria-busy={pending}>
    <div className="admin-login-field">
      <label htmlFor="admin-password">Kata sandi</label>
      <div className="admin-login-input">
        <input id="admin-password" name="password" type={visible ? "text" : "password"} autoComplete="current-password"
          required maxLength={1024} aria-describedby={error ? "admin-login-error" : undefined} />
        <button type="button" className="admin-login-reveal" aria-label="Tampilkan kata sandi" aria-pressed={visible}
          onClick={() => setVisible(!visible)}>{visible ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}</button>
      </div>
    </div>
    {error && <p id="admin-login-error" role="alert" className="admin-login-error">{error}</p>}
    <button type="submit" disabled={pending} className="admin-button admin-primary admin-login-submit">
      {pending ? "Memeriksa kata sandi…" : "Masuk"}{!pending && <FiArrowRight aria-hidden="true" />}
    </button>
  </form>;
}
