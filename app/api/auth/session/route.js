import { NextResponse } from "next/server";
import { getSessionAgent } from "@/lib/security/session";

export const runtime = "nodejs";

export async function GET() {
  const agent = await getSessionAgent();
  if (!agent) return NextResponse.json({ agent: null }, { status: 200 });
  return NextResponse.json({ agent });
}
