import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

function makeAgentCode() {
  return "ICD-" + new Date().getFullYear() + "-" + randomBytes(3).toString("hex").toUpperCase();
}

export async function POST(request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName || "").trim();
    const codename = String(body.codename || "").trim().replace(/\s+/g, " ");
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (fullName.length < 2 || fullName.length > 100) return NextResponse.json({ error: "Enter your full name." }, { status: 400 });
    if (!/^[a-zA-Z0-9][a-zA-Z0-9 _.-]{2,23}$/.test(codename)) return NextResponse.json({ error: "Codename must be 3–24 characters and use letters, numbers, spaces, dots, dashes or underscores." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    if (password.length < 10 || password.length > 72) return NextResponse.json({ error: "Password must be 10–72 characters." }, { status: 400 });

    const existing = await prisma.agent.findFirst({ where: { OR: [{ email }, { codename: { equals: codename, mode: "insensitive" } }] }, select: { email: true, codename: true } });
    if (existing) return NextResponse.json({ error: existing.email === email ? "An account already uses this email." : "That codename is already taken." }, { status: 409 });

    let agentCode = makeAgentCode();
    while (await prisma.agent.findUnique({ where: { agentCode }, select: { id: true } })) agentCode = makeAgentCode();
    const passwordHash = await hash(password, 12);
    const agent = await prisma.agent.create({
      data: { agentCode, codename, fullName, email, passwordHash, status: "PENDING", role: "AGENT" },
      select: { id: true, agentCode: true, codename: true, fullName: true, email: true, status: true }
    });
    return NextResponse.json({ message: "Registration received. Your account is awaiting Directorate approval.", agent }, { status: 201 });
  } catch (error) {
    if (error?.code === "P2002") return NextResponse.json({ error: "Email, codename or agent ID is already registered. Please try again." }, { status: 409 });
    console.error("ICD registration error:", error);
    return NextResponse.json({ error: "Registration could not be completed. Please try again." }, { status: 500 });
  }
}
