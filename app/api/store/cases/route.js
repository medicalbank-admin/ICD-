import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true, stock: { gt: 0 } },
      select: { id: true, sku: true, name: true, description: true, price: true, currency: true, imageUrl: true, images: true, stock: true, caseFile: { select: { caseCode: true, title: true, difficulty: true, summary: true, description: true, xpReward: true, evidence: { where: { isVisible: true }, orderBy: { sortOrder: "asc" }, select: { id: true, title: true, description: true, evidenceType: true, fileUrl: true } } } } },
      orderBy: { createdAt: "desc" }
    });
    return NextResponse.json({ cases: products.map(p => ({ ...p, price: Number(p.price) })) });
  } catch (error) {
    console.error("ICD store catalogue error:", error);
    return NextResponse.json({ error: "The case catalogue is temporarily unavailable." }, { status: 503 });
  }
}
