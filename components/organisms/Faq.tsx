const faq = [
  ["Apa bedanya mode percobaan dan akun?", "Tanpa akun, tautanmu hanya ada di memori server dan hilang saat halaman dimuat ulang atau setelah 30 menit tidak aktif (maksimal 10 tautan). Dengan akun, tautan dan riwayat kliknya tersimpan permanen di database PostgreSQL."],
  ["URL apa yang diterima?", "Hanya http dan https, panjang maksimal 2048 karakter, tanpa nama pengguna atau kata sandi, dan bukan alamat Tautik sendiri."],
  ["Bagaimana statistik dihitung?", "Setiap kali tautan pendek dibuka, Tautik mencatat waktu, sumber kunjungan, jenis perangkat, dan browser. Riwayat disimpan paling banyak 2000 klik terakhir per tautan."],
  ["Berapa lama tautan berlaku?", "Kamu memilih saat membuat tautan: 1 jam, 1 hari, 7 hari, 30 hari, atau selamanya. Setelah lewat, tautan pendek menampilkan pesan kedaluwarsa dan tidak mengalihkan lagi. Tautannya tetap ada di workspace, jadi statistiknya bisa dilihat. Memendekkan URL yang sama lagi memperbarui masa berlakunya."],
  ["Dari mana negara pengunjung diketahui?", "Dari header CDN atau proxy kalau ada (Cloudflare, Vercel, CloudFront). Kalau tidak ada, dari alamat IP pengunjung lewat data GeoIP offline. Akses dari jaringan lokal tercatat sebagai Tidak diketahui."],
  ["Apakah ada batas penggunaan?", "Ada. Satu alamat IP dibatasi 20 permintaan membuat tautan per menit, dan 20 permintaan hapus per menit."],
  ["Bagaimana cara menghapus tautan?", "Klik Hapus di daftar atau di halaman statistik, lalu klik sekali lagi untuk konfirmasi. Tautan langsung tidak bisa dibuka lagi."],
  ["Apakah pengguna lain bisa melihat tautan saya?", "Tidak. Daftar tautan, statistik, dan kode QR hanya bisa dibuka oleh pemiliknya. Yang publik hanya tautan pendeknya, yang memang untuk dibagikan."],
];

export default function Faq() {
  return (
    <section className="block" id="faq" aria-label="Pertanyaan umum">
      <div className="sec-head">
        <p className="eyebrow">PERTANYAAN UMUM</p>
        <h2>Yang sering ditanyakan.</h2>
      </div>
      <div className="faq">
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
