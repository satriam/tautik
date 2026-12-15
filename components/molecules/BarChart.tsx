type Point = { day: string; n: number };

const fmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });
const pretty = (day: string) => fmt.format(new Date(`${day}T00:00:00Z`));

export default function BarChart({ data }: { data: Point[] }) {
  const max = Math.max(1, ...data.map((d) => d.n));
  const total = data.reduce((s, d) => s + d.n, 0);
  return (
    <div role="img" aria-label={`Klik per hari, total ${total} dalam ${data.length} hari`}>
      <div className="bars">
        {data.map((d, i) => (
          <div key={d.day} className="bar-col" title={`${pretty(d.day)}: ${d.n} klik`}>
            <div className={`bar${i === data.length - 1 ? " today" : ""}`} style={{ height: `${(d.n / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="bar-x">
        <span>{pretty(data[0].day)}</span>
        <span>Hari ini</span>
      </div>
    </div>
  );
}
