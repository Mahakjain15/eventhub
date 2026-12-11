import { prisma } from "@/lib/db";
import { fail, ok, withOwnedEvent, zodMessage } from "@/lib/api";
import { sectionsSchema } from "@/lib/schemas";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await withOwnedEvent(id);
  if (r.error) return r.error;
  const p = sectionsSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail(zodMessage(p.error));
  await prisma.$transaction([
    prisma.eventSection.deleteMany({ where: { eventId: r.event.id } }),
    prisma.eventSection.createMany({
      data: p.data.map((s, order) => ({
        type: s.type,
        enabled: s.enabled,
        content: s.content,
        order,
        eventId: r.event.id,
      })),
    }),
  ]);
  return ok();
}
