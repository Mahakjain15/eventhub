import { prisma } from "@/lib/db";
import { fail, ok, withOwnedEvent, zodMessage } from "@/lib/api";
import { ticketsSchema } from "@/lib/schemas";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await withOwnedEvent(id);
  if (r.error) return r.error;
  const p = ticketsSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail(zodMessage(p.error));
  const existing = await prisma.ticketCategory.findMany({ where: { eventId: r.event.id }, include: { _count: { select: { registrations: true } } } });
  const keep = new Set(p.data.filter((t) => t.id).map((t) => t.id));
  for (const t of p.data) {
    const e = existing.find((x) => x.id === t.id);
    if (t.id && !e) return fail("Unknown ticket category.");
    if (e && t.quantity < e._count.registrations) return fail(`"${e.name}" already has ${e._count.registrations} registrations; quantity cannot go below that.`);
  }
  const removed = existing.filter((e) => !keep.has(e.id));
  const blocked = removed.find((e) => e._count.registrations > 0);
  if (blocked) return fail(`"${blocked.name}" has registrations and cannot be removed.`);
  await prisma.$transaction([
    prisma.ticketCategory.deleteMany({ where: { id: { in: removed.map((e) => e.id) } } }),
    ...p.data.map((t) => t.id
      ? prisma.ticketCategory.update({ where: { id: t.id }, data: { name: t.name, quantity: t.quantity } })
      : prisma.ticketCategory.create({ data: { name: t.name, quantity: t.quantity, eventId: r.event.id } })),
  ]);
  return ok();
}
