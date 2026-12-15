"use client";

import { useState } from "react";

export default function CopyButton({ path, label = "Salin" }: { path: string; label?: string }) {
  const [done, setDone] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(`${location.origin}${path}`);
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  }

  return (
    <button className="secondary" onClick={copy}>
      {done ? "Tersalin" : label}
    </button>
  );
}
