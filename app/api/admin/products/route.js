import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionAgent } from "@/lib/security/session";

export const runtime = "nodejs";

function isCloudinaryImage(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" &&
      url.hostname === "res.cloudinary.com" &&
      /^\/[\w-]+\/image\/upload\//.test(url.pathname);
  } catch {
    return false;
  }
}

export async function POST(request) {
  try {
    const admin = await getSessionAgent();
    if (!admin || admin.status !== "ACTIVE" || admin.role !== "ADMIN") {
      return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });
    }

    const body = await request.json();
    const sku = String(body.sku || "").trim().toUpperCase();
    const name = String(body.name || "").trim();
    const description = String(body.description || "").trim();
    const price = Number(body.price);
    const stock = Number(body.stock);

    // Accept both the current URL array and Cloudinary upload objects so a
    // successful upload is not lost if the client sends the object form.
    const rawImages = Array.isArray(body.images) ? body.images : [];
    const images = rawImages
      .map((image) => typeof image === "string" ? image : image?.url || image?.secure_url || "")
      .map((url) => String(url).trim())
      .filter(isCloudinaryImage)
      .filter((url, index, all) => all.indexOf(url) === index)
      .slice(0, 8);

    if (!/^[A-Z0-9-]{3,32}$/.test(sku)) {
      return NextResponse.json({ error: "Enter a product code (SKU) using 3–32 letters, numbers or hyphens." }, { status: 400 });
    }
    if (name.length < 3 || name.length > 160) {
      return NextResponse.json({ error: "Product name must be between 3 and 160 characters." }, { status: 400 });
    }
    if (description.length < 12 || description.length > 10000) {
      return NextResponse.json({ error: "Product description must be between 12 and 10,000 characters." }, { status: 400 });
    }
    if (!Number.isFinite(price) || price <= 0 || price > 100000000) {
      return NextResponse.json({ error: "Enter a valid product price greater than zero." }, { status: 400 });
    }
    if (!Number.isInteger(stock) || stock < 0 || stock > 10000) {
      return NextResponse.json({ error: "Enter a whole-number stock quantity between 0 and 10,000." }, { status: 400 });
    }
    if (images.length < 1) {
      return NextResponse.json({ error: "The photograph upload completed, but no valid Cloudinary image URL reached the product form. Please remove the photo, upload it again, and retry." }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        sku, name, description, price, stock,
        imageUrl: images[0],
        images,
        currency: "PKR",
        isActive: true
      }
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "CREATE",
        entityType: "Product",
        entityId: product.id,
        metadata: { sku, name, imageCount: images.length }
      }
    });

    return NextResponse.json({
      message: "Product published to the storefront.",
      product: {
        id: product.id, sku, name, price: Number(product.price),
        stock: product.stock, images, imageUrl: images[0], isActive: true
      }
    }, { status: 201 });
  } catch (error) {
    console.error("ICD product creation error:", error);
    if (error?.code === "P2002") {
      return NextResponse.json({ error: "That product code (SKU) is already in use. Choose a different code." }, { status: 409 });
    }
    return NextResponse.json({ error: "The product could not be saved. Please check the details and try again." }, { status: 500 });
  }
}