import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export default async function Confirmation({ params }: { params: { slug: string; code: string } }) {
  const reg = await prisma.registration.findFirst({ where: { code: params.code, event: { slug: params.slug } }, include: { event: true, ticket: true } });
  if (!reg) notFound();
  const e = reg.event;
  return (
    <main className="container narrow stack">
      <div className="card stack">
        <div className="alert s" role="status">You're registered, {reg.name}. A confirmation email is on its way to {reg.email}.</div>
        <h1>{e.name}</h1>
        <div className="grid g2">
          <div><span className="muted small">Registration ID</span><h2 style={{ letterSpacing: 1 }}>{reg.code}</h2></div>
          <div><span className="muted small">Ticket</span><h2>{reg.ticket.name}</h2></div>
        </div>
        <p style={{ margin: 0 }}>{fmtDate(e.date)} · {e.startTime}–{e.endTime}<br />{e.venue}</p>
        <p className="muted small" style={{ margin: 0 }}>Keep your registration ID. You may be asked for it at the event.</p>
        <Link className="btn secondary" href={`/event/${e.slug}`}>Back to the event page</Link>
      </div>
    </main>
  );
}
