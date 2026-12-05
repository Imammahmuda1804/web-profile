"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/login")
      .then((r) => r.json())
      .then((d) => setConfigured(Boolean(d?.configured)))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Login gagal");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-800 bg-gray-900 p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Admin CMS Login</h1>
          <p className="text-sm text-gray-400 mt-1">
            Masukkan password admin untuk mengelola konten portfolio.
          </p>
        </div>

        {!configured && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-950/40 p-4 text-sm text-amber-200">
            <strong>Perhatian:</strong> <code>ADMIN_PASSWORD</code> belum diset di{" "}
            <code>.env.local</code> atau environment Netlify. Set{" "}
            <code>ADMIN_PASSWORD</code> terlebih dahulu untuk mengaktifkan login admin.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-password" className="block text-sm text-gray-300 mb-1.5">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3.5 py-2.5 text-white text-sm focus:border-cyan-400 focus:outline-none"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !configured}
            className="w-full bg-cyan-400 text-slate-950 font-semibold py-2.5 rounded-lg hover:bg-cyan-300 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Memverifikasi..." : "Masuk ke Admin"}
          </button>
        </form>

        <div className="pt-2 border-t border-gray-800 text-center">
          <Link href="/" className="text-sm text-cyan-400 hover:underline">
            ← Kembali ke Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
