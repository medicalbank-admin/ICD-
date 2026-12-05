import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { getSessionAgent } from "@/lib/security/session";

export const runtime = "nodejs";

export async function POST() {
  const admin = await getSessionAgent();
  if (!admin || admin.status !== "ACTIVE" || admin.role !== "ADMIN") {
    return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });
  }
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({ error: "Image storage is not configured. Add the three Cloudinary environment variables in Vercel." }, { status: 503 });
  }
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "icd/products";
  const payload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = createHash("sha1").update(payload).digest("hex");
  return NextResponse.json({ cloudName, apiKey, timestamp, folder, signature });
}
