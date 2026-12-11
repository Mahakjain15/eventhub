import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { fail, ok, zodMessage } from "@/lib/api";
import { loginSchema } from "@/lib/schemas";

export async function POST(req: Request) {
  const p = loginSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail(zodMessage(p.error));
  const org = await prisma.organization.findUnique({ where: { email: p.data.email } });
  if (!org || !org.active || !(await bcrypt.compare(p.data.password, org.passwordHash))) return fail("Wrong email or password.", 401);
  await createSession(org.id);
  return ok();
}
