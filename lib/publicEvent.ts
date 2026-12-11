import { prisma } from "./db";
import { regState } from "./reg";
import { plain } from "./api";

export async function loadPublicEvent(slug: string) {
  const event = await prisma.event.findUnique({
    where: { slug },
    include: { sections: { orderBy: { order: "asc" } }, fields: { orderBy: { order: "asc" } }, tickets: { orderBy: { name: "asc" } } },
  });
  if (!event || ["draft", "cancelled"].includes(event.status)) return null;
  const groups = await prisma.registration.groupBy({ by: ["ticketCategoryId"], where: { eventId: event.id }, _count: true });
  const counts: Record<string, number> = {};
  groups.forEach((g) => (counts[g.ticketCategoryId] = g._count));
  return plain({ event, state: regState(event, counts) });
}
