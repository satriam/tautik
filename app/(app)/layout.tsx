import { ReactNode, Suspense } from "react";
import Copyright from "@/components/atoms/Copyright";
import { requireUser } from "@/lib/session";

// Penjaga: semua halaman di grup ini hanya untuk akun yang sudah masuk.
async function Guard({ children }: { children: ReactNode }) {
  await requireUser();
  return <>{children}</>;
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={<main className="wrap app"><p className="muted">Memuat…</p></main>}>
        <Guard>{children}</Guard>
      </Suspense>
      <footer className="foot slim">
        <div className="foot-note"><Copyright /></div>
      </footer>
    </>
  );
}
