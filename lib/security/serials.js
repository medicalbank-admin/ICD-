import { createHash, randomBytes } from "node:crypto";

export function hashCaseSerial(serial) {
  const normalized = String(serial || "").replace(/\\s+/g, "").toUpperCase();
  if (!/^[A-Z0-9-]{10,64}$/.test(normalized)) throw new Error("Invalid case serial format");
  return createHash("sha256").update(normalized, "utf8").digest("hex");
}

export function generateCaseSerial() {
  const body = randomBytes(16).toString("hex").toUpperCase();
  return body.match(/.{1,4}/g).join("-");
}
