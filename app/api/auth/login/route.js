import { NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/security/session";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!email || !password) return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
    const agent = await prisma.agent.findUnique({ where: { email } });
    if (!agent || !(await compare(password, agent.passwordHash))) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    if (!agent.emailVerifiedAt) return NextResponse.json({ error: "Please verify your email address using the link we sent before signing in." }, { status: 403 });
    if (agent.status === "SUSPENDED") return NextResponse.json({ error: "This account is suspended. Contact the Directorate." }, { status: 403 });
    await createSession(agent);
    return NextResponse.json({
      message: agent.status === "PENDING" ? "Your registration is awaiting approval." : "Authentication successful.",
      redirectTo: agent.status !== "ACTIVE" ? "/pending" : agent.role === "ADMIN" ? "/admin" : "/portal",
      agent: { agentCode: agent.agentCode, codename: agent.codename, fullName: agent.fullName, status: agent.status, role: agent.role }
    });
  } catch (error) {
    console.error("ICD login error:", error);
    return NextResponse.json({ error: "Sign-in is temporarily unavailable." }, { status: 500 });
  }
}
