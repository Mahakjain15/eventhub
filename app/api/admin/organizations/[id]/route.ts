import { prisma } from "@/lib/db";
import { getAdmin } from "@/lib/adminAuth";
import { fail, ok } from "@/lib/api";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await getAdmin())) return fail("Please log in as an administrator.", 401);
  const body = await req.json().catch(() => null);
  if (!body || typeof body.active !== "boolean") return fail("Invalid organization status.");
  await prisma.organization.update({ where: { id }, data: { active: body.active } });
  return ok();
}
