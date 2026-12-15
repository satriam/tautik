import Workspace from "@/components/organisms/Workspace";

export const metadata = { title: "Workspace · Tautik" };

export default function WorkspacePage() {
  return (
    <main className="wrap app">
      <header className="page-head">
        <p className="eyebrow">WORKSPACE</p>
        <h1 className="page-title">Kelola tautanmu</h1>
        <p className="muted">Buat, cari, bagikan, dan hapus tautan di satu tempat.</p>
      </header>
      <Workspace />
    </main>
  );
}
