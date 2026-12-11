import { prisma } from "@/lib/db";
import { fail, ok, withOwnedEvent, zodMessage } from "@/lib/api";
import { fieldsSchema } from "@/lib/schemas";
import { slugify } from "@/lib/utils";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const r = await withOwnedEvent(params.id);
  if (r.error) return r.error;
  const p = fieldsSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail(zodMessage(p.error));
  for (const f of p.data) if (["dropdown", "radio", "checkbox"].includes(f.type) && f.options.length < 1) return fail(`"${f.label}" needs at least one option.`);
  const used = new Set<string>();
  const rows = p.data.map((f, order) => {
    const base = slugify(f.label) || "field"; let key = base, i = 1;
    while (used.has(key)) key = `${base}-${++i}`;
    used.add(key);
    return { ...f, key, order, eventId: r.event.id };
  });
  await prisma.$transaction([prisma.formField.deleteMany({ where: { eventId: r.event.id } }), prisma.formField.createMany({ data: rows })]);
  return ok();
}
