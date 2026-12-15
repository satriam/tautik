import Link from "next/link";
import AuthButton from "../atoms/AuthButton";
import Copyright from "../atoms/Copyright";
import Logo from "../atoms/Logo";

export default function SiteFooter() {
  return (
    <>
      <section className="wrap tight-top block">
        <div className="cta">
          <div>
            <h2>Siap memendekkan tautan pertama?</h2>
            <p>Tidak perlu akun. Tempel URL dan selesai dalam beberapa detik.</p>
          </div>
          <AuthButton className="btn primary">Daftar gratis</AuthButton>
        </div>
      </section>
      <footer className="foot">
        <div className="foot-in">
          <div>
            <span className="brand"><Logo size={24} /></span>
            <p>Pemendek URL dengan kode QR dan statistik klik.</p>
          </div>
          <div>
            <h4>Halaman</h4>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/workspace">Workspace</Link>
            <a href="#statistik">Statistik</a>
            <a href="#fitur">Fitur</a>
          </div>
          <div>
            <h4>Bantuan</h4>
            <a href="#cara-kerja">Cara kerja</a>
            <a href="#faq">Pertanyaan umum</a>
          </div>
        </div>
        <div className="foot-note"><Copyright /></div>
      </footer>
    </>
  );
}
