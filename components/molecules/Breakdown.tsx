export default function Breakdown({ title, rows }: { title: string; rows: { label: string; n: number }[] }) {
  const total = rows.reduce((s, r) => s + r.n, 0);
  return (
    <section className="panel small">
      <h3>{title}</h3>
      {rows.length === 0 ? (
        <p className="empty tight">Belum ada data.</p>
      ) : (
        <ul className="break">
          {rows.slice(0, 5).map((r) => (
            <li key={r.label}>
              <div className="break-row">
                <span>{r.label}</span>
                <span className="muted">{Math.round((r.n / total) * 100)}% · {r.n}</span>
              </div>
              <div className="meter"><i style={{ width: `${(r.n / total) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
