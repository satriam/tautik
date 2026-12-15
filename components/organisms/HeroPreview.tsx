import BarChart from "../molecules/BarChart";
import Sparkline from "../molecules/Sparkline";
import { sampleDays } from "./sample";

export default function HeroPreview() {
  const total = sampleDays.reduce((s, d) => s + d.n, 0);
  return (
    <div className="mock" aria-hidden>
      <div className="mock-bar">
        <i /><i /><i />
        <span className="badge">Contoh tampilan</span>
      </div>
      <div className="mock-body">
        <div className="mock-row">
          <span className="tile">T</span>
          <div className="info">
            <span className="short">/Kopi24</span>
            <div className="long">https://toko-kopi.id/promo/akhir-tahun-2026?utm_source=ig</div>
          </div>
          <Sparkline values={sampleDays.map((d) => d.n)} />
        </div>
        <div className="mock-stats">
          <div><b>{total}</b><span>Total klik</span></div>
          <div><b>27</b><span>Hari ini</span></div>
          <div><b>+54%</b><span>vs pekan lalu</span></div>
        </div>
        <BarChart data={sampleDays} />
      </div>
    </div>
  );
}
