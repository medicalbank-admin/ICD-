import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const orderNumber = String(searchParams.get("order") || "").trim().toUpperCase();
  const email = String(searchParams.get("email") || "").trim().toLowerCase();
  if (!orderNumber || !email) return NextResponse.json({ error: "Enter your order number and email address." }, { status: 400 });
  try {
    const order = await prisma.order.findFirst({
      where: { orderNumber, customerEmail: email },
      select: { orderNumber: true, status: true, total: true, currency: true, createdAt: true, updatedAt: true, trackingCode: true, city: true, items: { select: { quantity: true, unitPrice: true, product: { select: { name: true } } } } }
    });
    if (!order) return NextResponse.json({ error: "No matching order was found. Check your order number and email." }, { status: 404 });
    return NextResponse.json({ order: { ...order, total: Number(order.total), items: order.items.map(i => ({ ...i, unitPrice: Number(i.unitPrice) })) } });
  } catch (error) {
    console.error("ICD order tracking error:", error);
    return NextResponse.json({ error: "Order tracking is temporarily unavailable." }, { status: 503 });
  }
}
