import { prisma } from "@/lib/db";
import { getOrg } from "@/lib/auth";
import { fail, ok, zodMessage } from "@/lib/api";
import { eventSchema } from "@/lib/schemas";
import { uniqueSlug, defaultFields, seedSections, DEFAULT_THEME } from "@/lib/events";

export async function GET() {
  const org = await getOrg();
  if (!org) return fail("Please log in.", 401);
  return ok(await prisma.event.findMany({ where: { orgId: org.id }, orderBy: { date: "desc" } }));
}
export async function POST(req: Request) {
  const org = await getOrg();
  if (!org) return fail("Please log in.", 401);
  const p = eventSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail(zodMessage(p.error));
  const d = p.data;
  const event = await prisma.event.create({
    data: {
      ...d, orgId: org.id, date: new Date(d.date), slug: await uniqueSlug(d.name), contactPhone: d.contactPhone || null, videoUrl: d.videoUrl || null,
      theme: DEFAULT_THEME,
      fields: { create: defaultFields },
      tickets: { create: [{ name: "General", quantity: 100 }] },
      sections: { create: seedSections(d.description, d.venue) },
    },
  });
  return ok({ id: event.id });
}
