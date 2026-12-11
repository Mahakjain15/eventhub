import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { fail, ok, zodMessage } from "@/lib/api";
import { signupSchema } from "@/lib/schemas";

export async function POST(req: Request) {
  const p = signupSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail(zodMessage(p.error));
  const d = p.data;
  if (await prisma.organization.findUnique({ where: { email: d.email } })) return fail("An account with this email already exists.", 409);
  const org = await prisma.organization.create({
    data: { name: d.name, email: d.email, phone: d.phone, passwordHash: await bcrypt.hash(d.password, 10), description: d.description || null, logoUrl: d.logoUrl || null },
  });
  await createSession(org.id);
  return ok();
}
