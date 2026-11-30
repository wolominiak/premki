import { NextResponse } from "next/server";
import { getAccount, leadUrl } from "@/lib/sp";

// Przekierowanie do wniosku banku przez link partnerski System Partnerski
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getAccount(slug);
  const target = a ? leadUrl(a) : "";
  if (!target) {
    return NextResponse.redirect(new URL(a ? `/premia/${slug}` : "/", req.url), 302);
  }
  return NextResponse.redirect(target, 302);
}
