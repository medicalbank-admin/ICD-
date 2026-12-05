import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
const makeCode = () => "ICD-" + new Date().getFullYear() + "-" + randomBytes(3).toString("hex").toUpperCase();

export async function POST(request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName || "").trim();
    const codename = String(body.codename || "").trim().replace(/\s+/g, " ");
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (fullName.length < 2 || fullName.length > 100) return NextResponse.json({ error: "Enter your full name." }, { status: 400 });
    if (!/^[a-zA-Z0-9][a-zA-Z0-9 _.-]{2,23}$/.test(codename)) return NextResponse.json({ error: "Codename must be 3–24 valid characters." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    if (!(password.length >= 10 && password.length <= 72 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password))) {
      return NextResponse.json({ error: "Use 10–72 characters with uppercase, lowercase, a number and a symbol." }, { status: 400 });
    }

    const exists = await prisma.agent.findFirst({
      where: { OR: [{ email }, { codename: { equals: codename, mode: "insensitive" } }] },
      select: { email: true, codename: true }
    });
    if (exists) return NextResponse.json({ error: exists.email === email ? "An account already uses this email." : "That codename is already taken." }, { status: 409 });

    let agentCode = makeCode();
    while (await prisma.agent.findUnique({ where: { agentCode }, select: { id: true } })) agentCode = makeCode();

    const agent = await prisma.agent.create({
      data: {
        agentCode,
        codename,
        fullName,
        email,
        passwordHash: await hash(password, 12),
        status: "PENDING",
        role: "AGENT"
      },
      select: { agentCode: true }
    });

    return NextResponse.json({
      message: "Registration submitted successfully. Your account is awaiting Directorate approval.",
      agent: { agentCode: agent.agentCode }
    }, { status: 201 });
  } catch (error) {
    if (error?.code === "P2002") return NextResponse.json({ error: "Email, codename or agent ID is already registered." }, { status: 409 });
    console.error("Registration error", error);
    return NextResponse.json({ error: "Registration could not be completed." }, { status: 500 });
  }
}