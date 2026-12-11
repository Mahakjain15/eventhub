import { prisma } from "@/lib/db";
import { fail, ok, withOwnedEvent, zodMessage } from "@/lib/api";
import { eventPatchSchema } from "@/lib/schemas";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await withOwnedEvent(id);
  if (r.error) return r.error;
  const p = eventPatchSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail(zodMessage(p.error));
  const { date, regStart, regEnd, slug, contactPhone, videoUrl, ...rest } = p.data;
  if (slug && slug !== r.event.slug && (await prisma.event.findUnique({ where: { slug } }))) return fail("That public link is already taken.", 409);
  if (rest.status === "published") {
    const n = await prisma.ticketCategory.count({ where: { eventId: r.event.id } });
    if (!n) return fail("Add at least one ticket category before publishing.");
  }
  await prisma.event.update({
    where: { id: r.event.id },
    data: {
      ...rest, ...(slug ? { slug } : {}), ...(date ? { date: new Date(date) } : {}),
      ...(regStart !== undefined ? { regStart: regStart ? new Date(regStart) : null } : {}),
      ...(regEnd !== undefined ? { regEnd: regEnd ? new Date(regEnd) : null } : {}),
      ...(contactPhone !== undefined ? { contactPhone: contactPhone || null } : {}),
      ...(videoUrl !== undefined ? { videoUrl: videoUrl || null } : {}),
    },
  });
  return ok();
}
export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await withOwnedEvent(id);
  if (r.error) return r.error;
  await prisma.event.delete({ where: { id: r.event.id } });
  return ok();
}
