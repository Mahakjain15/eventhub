import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./db";

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET || "dev-only-secret");

export async function createSession(orgId: string) {
  const token = await new SignJWT({ orgId }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(secret());
  cookies().set("token", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
}
export function destroySession() { cookies().delete("token"); }

export async function getOrg() {
  const t = cookies().get("token")?.value;
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, secret());
    return await prisma.organization.findUnique({
      where: { id: payload.orgId as string },
      select: { id: true, name: true, email: true, logoUrl: true },
    });
  } catch { return null; }
}
export async function requireOrg() {
  const o = await getOrg();
  if (!o) redirect("/login");
  return o;
}
