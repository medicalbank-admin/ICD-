import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionAgent } from "@/lib/security/session";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const admin = await getSessionAgent();
    if (!admin || admin.status !== "ACTIVE" || admin.role !== "ADMIN") return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });
    const body = await request.json();
    const sku = String(body.sku || "").trim().toUpperCase();
    const name = String(body.name || "").trim();
    const description = String(body.description || "").trim();
    const imageUrl = String(body.imageUrl || "").trim();
    const price = Number(body.price);
    const stock = Number(body.stock);
    if (!/^[A-Z0-9-]{3,32}$/.test(sku) || name.length < 3 || description.length < 12 || !Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0 || stock > 10000) {
      return NextResponse.json({ error: "Enter a valid SKU, case name, description, price and stock quantity." }, { status: 400 });
    }
    if (imageUrl && (!/^https:\/\//i.test(imageUrl) || imageUrl.length > 1000)) return NextResponse.json({ error: "Case image must be a valid HTTPS image URL." }, { status: 400 });
    const product = await prisma.product.create({ data: { sku, name, description, price, stock, imageUrl: imageUrl || null, currency: "PKR", isActive: true } });
    await prisma.auditLog.create({ data: { actorId: admin.id, action: "CREATE", entityType: "Product", entityId: product.id, metadata: { sku, name } } });
    return NextResponse.json({ message: "Case listing published to the storefront.", product: { id: product.id, sku, name, price: Number(product.price), stock: product.stock } }, { status: 201 });
  } catch (error) {
    console.error("ICD product creation error:", error);
    return NextResponse.json({ error: error.code === "P2002" ? "That SKU is already in use." : "The case listing could not be created." }, { status: 400 });
  }
}
