"use client";

import { useEffect, useRef } from "react";

export default function QrDialog({ code, onClose }: { code: string | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (code && !d.open) d.showModal();
    if (!code && d.open) d.close();
  }, [code]);

  return (
    <dialog ref={ref} className="dialog" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      {code && (
        <div className="dialog-in">
          <h3>Kode QR</h3>
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG dinamis dari API sendiri */}
          <img className="qr" src={`/api/qr/${code}`} alt={`Kode QR untuk /${code}`} width={240} height={240} />
          <p className="short-mono">/{code}</p>
          <div className="row">
            <a className="btn secondary" href={`/api/qr/${code}?dl=1`} download>Unduh SVG</a>
            <button className="secondary" onClick={onClose}>Tutup</button>
          </div>
        </div>
      )}
    </dialog>
  );
}
