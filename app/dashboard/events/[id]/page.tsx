import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireOrg } from "@/lib/auth";
import { plain } from "@/lib/api";
import Manager from "@/components/Manager";

export const dynamic = "force-dynamic";
export default async function Page({ params, searchParams }: any) {
  const p = await params;
  const s = await searchParams;
  const org = await requireOrg();
  // Ownership enforced in the query itself: another org's id simply returns nothing.
  const event = await prisma.event.findFirst({
    where: { id: p.id, orgId: org.id },
    include: { sections: { orderBy: { order: "asc" } }, fields: { orderBy: { order: "asc" } }, tickets: { include: { _count: { select: { registrations: true } } }, orderBy: { name: "asc" } }, _count: { select: { registrations: true } } },
  });
  if (!event) notFound();
  const byDay = await prisma.registration.findMany({ where: { eventId: event.id }, select: { createdAt: true }, orderBy: { createdAt: "asc" } });
  return (<><p><Link href="/dashboard">← All events</Link></p><Manager event={plain(event)} days={plain(byDay)} initialTab={s?.tab || "overview"} /></>);
}
