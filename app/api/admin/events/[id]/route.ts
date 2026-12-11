import { prisma } from "@/lib/db";
import { getAdmin } from "@/lib/adminAuth";
import { fail, ok } from "@/lib/api";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await getAdmin())) return fail("Please log in as an administrator.", 401);
  const body = await req.json().catch(() => null);
  if (!body || body.status !== "cancelled") return fail("Invalid event status.");
  await prisma.event.update({ where: { id }, data: { status: "cancelled" } });
  return ok();
}
