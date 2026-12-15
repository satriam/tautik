import { NextRequest, NextResponse } from "next/server";
import { countryOf } from "@/lib/geo";
import { hitLink } from "@/lib/links";
import { parseUA, refHost } from "@/lib/stats";

export async function GET(req: NextRequest, ctx: RouteContext<"/[code]">) {
  const { code } = await ctx.params;
  const { dev, br } = parseUA(req.headers.get("user-agent") ?? "");
  const hit = await hitLink(code, { ref: refHost(req.headers.get("referer")), dev, br, country: countryOf(req.headers) });
  if (!hit) return new NextResponse("Tautan tidak ditemukan", { status: 404 });
  if ("expired" in hit) return new NextResponse("Tautan ini sudah kedaluwarsa", { status: 410 });
  return NextResponse.redirect(hit.url, 307);
}
