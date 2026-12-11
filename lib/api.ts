import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getOrg } from "./auth";
import { prisma } from "./db";

export const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });
export const ok = (data: any = { ok: true }) => NextResponse.json(data);

export function zodMessage(e: ZodError) {
  const i = e.issues[0];
  return `${i.path.join(".") || "input"}: ${i.message}`;
}
/** Every org-scoped route goes through this: 401 if logged out, 404 if the event is not owned by the org. */
export async function withOwnedEvent(id: string, include?: any) {
  const org = await getOrg();
  if (!org) return { error: fail("Please log in.", 401) } as any;
  const event = await prisma.event.findFirst({ where: { id, orgId: org.id }, include });
  if (!event) return { error: fail("Event not found.", 404) } as any;
  return { org, event } as any;
}
export const plain = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
