import { NextRequest, NextResponse } from "next/server";
import { deleteLink } from "@/lib/links";
import { clientIp, currentOwner } from "@/lib/session";
import { rateLimit } from "@/lib/validate";

export async function DELETE(req: NextRequest, ctx: RouteContext<"/api/links/[code]">) {
  const owner = await currentOwner();
  if (!owner) return NextResponse.json({ error: "Belum masuk" }, { status: 401 });
  if (!rateLimit(`del:${clientIp(req)}`)) return NextResponse.json({ error: "Terlalu banyak permintaan" }, { status: 429 });

  const { code } = await ctx.params;
  // milik orang lain diperlakukan sama seperti tidak ada
  if (!(await deleteLink(code, owner))) return NextResponse.json({ error: "Tautan tidak ditemukan" }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
