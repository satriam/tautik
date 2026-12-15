"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Logo from "../atoms/Logo";
import { useAuth } from "../providers/AuthProvider";

const guestLinks = [
  { href: "/#fitur", label: "Fitur" },
  { href: "/#statistik", label: "Statistik" },
  { href: "/#cara-kerja", label: "Cara kerja" },
  { href: "/#faq", label: "FAQ" },
];
const appLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/workspace", label: "Workspace" },
];

function UserMenu({ name }: { name: string }) {
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div className="menu" ref={ref}>
      <button className="menu-btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="avatar" aria-hidden>{name[0].toUpperCase()}</span>
        <span className="menu-name">@{name}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <div className="menu-pop" role="menu">
          <div className="menu-head">Masuk sebagai <b>@{name}</b></div>
          <Link role="menuitem" href="/dashboard" onClick={() => setOpen(false)}>Dashboard</Link>
          <Link role="menuitem" href="/workspace" onClick={() => setOpen(false)}>Workspace</Link>
          <hr />
          <button role="menuitem" onClick={() => { setOpen(false); logout(); }}>Keluar</button>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { user, openAuth } = useAuth();
  const path = usePathname();
  const links = user ? appLinks : guestLinks;
  const active = (href: string) => (href === "/workspace" ? path.startsWith("/workspace") || path.startsWith("/stats") : path === href);

  return (
    <header className="topbar">
      <div className="topbar-in">
        <Link href="/" className="brand" aria-label="Tautik, ke beranda"><Logo size={26} /></Link>
        <nav className="topbar-center" aria-label="Utama">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined}>{l.label}</Link>
          ))}
        </nav>
        <div className="topbar-right">
          {user === undefined ? null : user ? (
            <UserMenu name={user} />
          ) : (
            <>
              <button className="plain" onClick={() => openAuth("masuk")}>Masuk</button>
              <button className="primary sm" onClick={() => openAuth("daftar")}>Daftar gratis</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
