import { connection } from "next/server";
import Link from "next/link";
import { FiArrowLeft, FiInfo, FiRotateCw } from "react-icons/fi";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import { isAdminLoginConfigured } from "@/lib/server/adminConfiguration";

export const metadata = { title: "Masuk ke editor" };

export default async function AdminLoginPage() {
  await connection();
  const configured = isAdminLoginConfigured();

  return <div className="admin-login">
    <header className="admin-login-nav">
      <Link href="/" className="admin-login-brand"><span aria-hidden="true">IM</span>Imam Mahmuda</Link>
      <Link href="/" className="admin-login-back"><FiArrowLeft aria-hidden="true" />Kembali ke portofolio</Link>
    </header>
    <main className="admin-login-main">
      <section className="admin-login-panel" aria-labelledby="admin-login-title">
        <h1 id="admin-login-title">{configured ? "Masuk ke editor" : "Akses editor belum siap"}</h1>
        {configured ? <>
          <p className="admin-login-lede">Masukkan kata sandi admin untuk mengelola portofolio.</p>
          <AdminLoginForm />
        </> : <>
          <p className="admin-login-lede">Sambungkan penyimpanan Supabase untuk mengaktifkan login admin.</p>
          <div className="admin-login-notice">
            <FiInfo aria-hidden="true" />
            <p>Setelah konfigurasi server selesai, muat ulang halaman ini.</p>
          </div>
          <a className="admin-button admin-login-reload" href="/admin/login"><FiRotateCw aria-hidden="true" />Muat ulang</a>
        </>}
      </section>
    </main>
  </div>;
}
