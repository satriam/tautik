"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAuth } from "../providers/AuthProvider";

// Tombol ajakan: membuka dialog daftar untuk tamu, atau menuju dashboard untuk yang sudah masuk.
export default function AuthButton({ children, className }: { children: ReactNode; className?: string }) {
  const { user, openAuth } = useAuth();
  return user ? (
    <Link className={className} href="/dashboard">Buka dashboard</Link>
  ) : (
    <button className={className} onClick={() => openAuth("daftar")}>{children}</button>
  );
}
