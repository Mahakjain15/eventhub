import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./db";

const secret = () => new TextEncoder().encode(process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET || "dev-only-admin-secret");

export async function createAdminSession(adminId: string) {
  const token = await new SignJWT({ adminId }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(secret());
  const store = await cookies();
  store.set("admin_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function destroyAdminSession() {
  const store = await cookies();
  store.delete("admin_token");
}

export async function getAdmin() {
  const store = await cookies();
  const token = store.get("admin_token")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return await prisma.admin.findUnique({
      where: { id: payload.adminId as string },
      select: { id: true, name: true, email: true },
    });
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
