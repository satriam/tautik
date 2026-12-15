const features = [
  { title: "Kode QR otomatis", body: "Setiap tautan punya kode QR yang siap dipindai atau diunduh sebagai SVG.", d: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM19 14h2v2h-2zM14 19h2v2h-2zM18 18h3v3h-3z" },
  { title: "Statistik per tautan", body: "Klik harian, negara pengunjung, hari terbaik, dan 10 klik terbaru.", d: "M4 20V10M10 20V4M16 20v-8M22 20H2" },
  { title: "Perangkat dan sumber", body: "Ponsel atau desktop, Chrome atau Safari, dari Instagram atau pencarian. Semuanya terbaca.", d: "M7 2h10v20H7zM11 18h2" },
  { title: "Negara pengunjung", body: "Lihat dari negara mana tautanmu dibuka, lengkap dengan bendera.", d: "M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" },
  { title: "Masa berlaku", body: "Pilih tautan berlaku 1 jam sampai 30 hari, atau selamanya. Setelah itu tautan berhenti dialihkan.", d: "M12 6v6l4 2M12 3a9 9 0 100 18 9 9 0 000-18z" },
  { title: "Cari dan urutkan", body: "Temukan tautan lama lewat kata kunci, atau urutkan menurut klik terbanyak.", d: "M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-4.5-4.5" },
  { title: "Coba tanpa daftar", body: "Mode percobaan langsung bisa dipakai dan tidak menyimpan apa pun. Akun menyimpan tautan permanen di database.", d: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" },
  { title: "Aman secara bawaan", body: "Hanya URL http dan https, tanpa kata sandi di dalamnya, dengan batas 20 permintaan per menit.", d: "M5 11h14v10H5zM8 11V7a4 4 0 018 0v4" },
];

export default function Features() {
  return (
    <section className="block" id="fitur" aria-label="Fitur">
      <div className="sec-head">
        <p className="eyebrow">FITUR</p>
        <h2>Semua yang perlu untuk satu tautan.</h2>
      </div>
      <div className="features">
        {features.map((f) => (
          <article key={f.title} className="feature">
            <span className="icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={f.d} />
              </svg>
            </span>
            <h3>{f.title}</h3>
            <p>{f.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
