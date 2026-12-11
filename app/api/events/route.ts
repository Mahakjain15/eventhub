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
      orgId: org.id,
      name: d.name,
      description: d.description,
      category: d.category,
      date: new Date(d.date),
      startTime: d.startTime,
      endTime: d.endTime,
      mode: d.mode,
      venue: d.venue,
      organizerName: d.organizerName,
      contactEmail: d.contactEmail,
      contactPhone: d.contactPhone || null,
      bannerUrl: d.bannerUrl || null,
      logoUrl: d.logoUrl || null,
      videoUrl: d.videoUrl || null,
      slug: await uniqueSlug(d.name),
      theme: DEFAULT_THEME,
      fields: { create: defaultFields },
      tickets: { create: [{ name: "General", quantity: 100 }] },
      sections: { create: seedSections(d.description, d.venue) },
    },
  });
  return ok({ id: event.id });
}
