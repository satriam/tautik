import BarChart from "../molecules/BarChart";
import Breakdown from "../molecules/Breakdown";
import { sampleBrowser, sampleCountry, sampleDays, sampleDevice, sampleSource } from "./sample";

export default function Showcase() {
  return (
    <section className="band" id="statistik" aria-label="Contoh statistik">
      <div className="band-in">
        <div className="sec-head">
          <p className="eyebrow">STATISTIK</p>
          <h2>Tahu siapa yang mengklik, dari negara mana, dan kapan.</h2>
          <p>Setiap tautan punya halamannya sendiri. Berikut contoh tampilannya.</p>
        </div>
        <div className="split">
          <section className="panel">
            <div className="panel-head">
              <h2>Klik 14 hari terakhir</h2>
              <span className="badge">Contoh data</span>
            </div>
            <BarChart data={sampleDays} />
          </section>
          <Breakdown title="Sumber" rows={sampleSource} />
        </div>
        <div className="trio">
          <Breakdown title="Negara" rows={sampleCountry} />
          <Breakdown title="Perangkat" rows={sampleDevice} />
          <Breakdown title="Browser" rows={sampleBrowser} />
        </div>
      </div>
    </section>
  );
}
