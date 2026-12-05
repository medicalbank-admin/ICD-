import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();
    const customerName = String(body.customerName || "").trim();
    const customerEmail = String(body.customerEmail || "").trim().toLowerCase();
    const customerPhone = String(body.customerPhone || "").trim();
    const shippingAddress = String(body.shippingAddress || "").trim();
    const city = String(body.city || "").trim();
    const items = Array.isArray(body.items) ? body.items : [];
    const deliveryMethod = ["COURIER","SELF_PICKUP"].includes(body.deliveryMethod) ? body.deliveryMethod : "COURIER";
    const paymentMethod = ["COD","JAZZCASH","EASYPAISA","BANK"].includes(body.paymentMethod) ? body.paymentMethod : "";
    const paymentBank = paymentMethod === "BANK" ? String(body.paymentBank || "").trim() : null;
    const paymentAccountTitle = paymentMethod === "BANK" ? String(body.paymentAccountTitle || "").trim() : null;
    const paymentAccountNumber = ["BANK","JAZZCASH","EASYPAISA"].includes(paymentMethod) ? String(body.paymentAccountNumber || "").trim() : null;
    const paymentReference = String(body.paymentReference || "").trim() || null;
    if (!paymentMethod) return NextResponse.json({ error: "Choose a valid payment method." }, { status: 400 });
    if (paymentMethod === "BANK" && (!paymentBank || !paymentAccountTitle || !paymentAccountNumber)) return NextResponse.json({ error: "Complete your bank transfer details." }, { status: 400 });
    if (["JAZZCASH","EASYPAISA"].includes(paymentMethod) && !paymentAccountNumber) return NextResponse.json({ error: "Enter your wallet mobile number." }, { status: 400 });

    if (customerName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) || customerPhone.length < 7 || shippingAddress.length < 8 || city.length < 2) {
      return NextResponse.json({ error: "Please complete all customer and delivery details correctly." }, { status: 400 });
    }
    if (!items.length || items.length > 20) return NextResponse.json({ error: "Your cart is empty or contains too many different cases." }, { status: 400 });

    const quantities = new Map();
    for (const item of items) {
      const id = String(item.id || "");
      const quantity = Number(item.quantity);
      if (!id || !Number.isInteger(quantity) || quantity < 1 || quantity > 5) return NextResponse.json({ error: "Invalid case quantity." }, { status: 400 });
      quantities.set(id, (quantities.get(id) || 0) + quantity);
    }
    const orderNumber = "ICD-" + randomBytes(5).toString("hex").toUpperCase();
    const trackingCode = "TRK-" + randomBytes(6).toString("hex").toUpperCase();

    const order = await prisma.$transaction(async tx => {
      const ids = [...quantities.keys()];
      const products = await tx.product.findMany({ where: { id: { in: ids }, isActive: true } });
      if (products.length !== ids.length) throw new Error("One or more cases are no longer available.");
      let total = 0;
      const orderItems = [];
      for (const product of products) {
        const quantity = quantities.get(product.id);
        const changed = await tx.product.updateMany({ where: { id: product.id, isActive: true, stock: { gte: quantity } }, data: { stock: { decrement: quantity } } });
        if (changed.count !== 1) throw new Error(`Insufficient stock for ${product.name}.`);
        total += Number(product.price) * quantity;
        orderItems.push({ productId: product.id, quantity, unitPrice: product.price });
      }
      return tx.order.create({
        data: { orderNumber, trackingCode, customerName, customerEmail, customerPhone, shippingAddress, city, deliveryMethod, paymentMethod, paymentBank, paymentAccountTitle, paymentAccountNumber, paymentReference, total, currency: products[0]?.currency || "PKR", status: "PENDING", items: { create: orderItems } },
        select: { orderNumber: true, trackingCode: true, status: true, total: true, currency: true, createdAt: true }
      });
    });

    return NextResponse.json({ message: "Your order has been placed.", order: { ...order, total: Number(order.total) } }, { status: 201 });
  } catch (error) {
    console.error("ICD order placement error:", error);
    const message = error.message?.includes("Insufficient stock") || error.message?.includes("no longer available") ? error.message : "We could not place your order. Please try again.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
