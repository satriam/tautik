const steps = [
  { n: "1", title: "Tempel URL", body: "Salin tautan panjang dari mana saja, lalu tempel di kolom di atas." },
  { n: "2", title: "Bagikan", body: "Dapatkan tautan pendek dan kode QR. Kirim lewat chat, cetak di poster, atau taruh di bio." },
  { n: "3", title: "Pantau", body: "Lihat jumlah klik, perangkat, browser, dan sumber kunjungan di halaman statistik." },
];

export default function Steps() {
  return (
    <section className="block" id="cara-kerja" aria-label="Cara kerja">
      <div className="sec-head">
        <p className="eyebrow">CARA KERJA</p>
        <h2>Tiga langkah, tanpa daftar.</h2>
      </div>
      <ol className="steps">
        {steps.map((s) => (
          <li key={s.n}>
            <span className="step-num">{s.n}</span>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
