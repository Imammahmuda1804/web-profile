"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { resetToDefault } from "@/lib/portfolioStore";

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const handleReset = async () => {
    if (confirm("Reset semua data ke default? Data yang diubah akan hilang.")) {
      await resetToDefault();
      window.location.reload();
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-bold">⚙️ Admin Panel</h1>
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors">
            ← Lihat Portfolio
          </Link>
          <button
            type="button"
            onClick={handleReset}
            className="text-sm bg-red-600 hover:bg-red-500 px-3 py-1.5 rounded transition-colors cursor-pointer"
          >
            🔄 Reset ke Default
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="text-sm bg-gray-800 hover:bg-gray-700 border border-gray-700 px-3 py-1.5 rounded transition-colors cursor-pointer"
          >
            Keluar
          </button>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
