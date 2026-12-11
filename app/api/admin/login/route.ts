import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createAdminSession } from "@/lib/adminAuth";
import { fail, ok, zodMessage } from "@/lib/api";
import { loginSchema } from "@/lib/schemas";

export async function POST(req: Request) {
  const p = loginSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail(zodMessage(p.error));
  const admin = await prisma.admin.findUnique({ where: { email: p.data.email } });
  if (!admin || !(await bcrypt.compare(p.data.password, admin.passwordHash))) {
    return fail("Wrong email or password.", 401);
  }
  await createAdminSession(admin.id);
  return ok();
}
