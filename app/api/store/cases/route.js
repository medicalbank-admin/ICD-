import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true, stock: { gt: 0 } },
      select: { id: true, sku: true, name: true, description: true, price: true, currency: true, imageUrl: true, stock: true, caseFile: { select: { caseCode: true, difficulty: true, summary: true } } },
      orderBy: { createdAt: "desc" }
    });
    return NextResponse.json({ cases: products.map(p => ({ ...p, price: Number(p.price) })) });
  } catch (error) {
    console.error("ICD store catalogue error:", error);
    return NextResponse.json({ error: "The case catalogue is temporarily unavailable." }, { status: 503 });
  }
}
