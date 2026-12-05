import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { randomBytes, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function POST(request) {
  try {
    const configuredSecret = process.env.ICD_BOOTSTRAP_SECRET;
    const configuredEmail = String(process.env.ICD_BOOTSTRAP_EMAIL || "").trim().toLowerCase();
    if (!configuredSecret || configuredSecret.length < 32 || !configuredEmail) {
      return NextResponse.json({ error: "Initial administrator setup is not configured." }, { status: 503 });
    }
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const secret = String(body.bootstrapSecret || "");
    const password = String(body.password || "");
    const fullName = String(body.fullName || "").trim();
    const codename = String(body.codename || "").trim();
    if (!safeEqual(secret, configuredSecret) || email !== configuredEmail) return NextResponse.json({ error: "Bootstrap credentials are invalid." }, { status: 403 });
    if (password.length < 12 || password.length > 72) return NextResponse.json({ error: "Administrator password must be at least 12 characters." }, { status: 400 });
    if (fullName.length < 2 || fullName.length > 100 || !/^[a-zA-Z0-9][a-zA-Z0-9 _.-]{2,23}$/.test(codename)) return NextResponse.json({ error: "Enter a valid name and a 3–24 character codename." }, { status: 400 });
    const existingAdmin = await prisma.agent.findFirst({ where: { role: "ADMIN" }, select: { id: true } });
    if (existingAdmin) return NextResponse.json({ error: "An administrator already exists. Bootstrap is permanently closed." }, { status: 409 });
    const existingEmail = await prisma.agent.findUnique({ where: { email }, select: { id: true } });
    if (existingEmail) return NextResponse.json({ error: "This email already has an agent account. Contact the system owner." }, { status: 409 });
    const agentCode = "ICD-" + new Date().getFullYear() + "-" + randomBytes(3).toString("hex").toUpperCase();
    const agent = await prisma.agent.create({
      data: { agentCode, codename, fullName, email, passwordHash: await hash(password, 12), status: "ACTIVE", role: "ADMIN" },
      select: { agentCode: true, codename: true, email: true }
    });
    return NextResponse.json({ message: "Initial administrator created. Sign in through the secure agent login.", agent }, { status: 201 });
  } catch (error) {
    console.error("ICD bootstrap error:", error);
    return NextResponse.json({ error: "Administrator setup could not be completed." }, { status: 500 });
  }
}
