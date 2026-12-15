import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { currentOwner } from "@/lib/session";
import { getLink } from "@/lib/links";

export async function GET(req: NextRequest, ctx: RouteContext<"/api/qr/[code]">) {
  const owner = await currentOwner();
  if (!owner) return new NextResponse("Belum masuk", { status: 401 });
  const { code } = await ctx.params;
  if (!(await getLink(code, owner))) return new NextResponse("Tautan tidak ditemukan", { status: 404 });

  // shortcut: origin dari permintaan; di belakang proxy, pastikan header host diteruskan.
  const svg = await QRCode.toString(`${req.nextUrl.origin}/${code}`, {
    type: "svg",
    margin: 2,
    color: { dark: "#010102", light: "#ffffff" }, // gelap di atas putih agar mudah dipindai
  });
  const headers: Record<string, string> = { "Content-Type": "image/svg+xml", "Cache-Control": "private, no-store" };
  if (req.nextUrl.searchParams.has("dl")) headers["Content-Disposition"] = `attachment; filename="tautik-${code}.svg"`;
  return new NextResponse(svg, { headers });
}
