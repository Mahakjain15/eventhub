import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireOrg } from "@/lib/auth";
import { fmtDate, fmtDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

function EventList({ events }: { events: any[] }) {
  if (!events.length) return <div className="empty">Nothing here yet.</div>;
  return <div className="stack">{events.map((e) => (
    <Link key={e.id} href={`/dashboard/events/${e.id}`} className="card row between" style={{ textDecoration: "none", color: "inherit" }}>
      <div><b>{e.name}</b><div className="muted small">{fmtDate(e.date)} · {e.venue}</div></div>
      <div className="row"><span className="small muted">{e._count.registrations} registered</span><span className={`badge ${e.status}`}>{e.status}</span></div>
    </Link>))}</div>;
}

export default async function Dashboard() {
  const org = await requireOrg();
  const [events, recent] = await Promise.all([
    prisma.event.findMany({ where: { orgId: org.id }, orderBy: { date: "asc" }, include: { _count: { select: { registrations: true } } } }),
    prisma.registration.findMany({ where: { event: { orgId: org.id } }, orderBy: { createdAt: "desc" }, take: 8, include: { event: { select: { id: true, name: true } } } }),
  ]);
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  const upcoming = events.filter((e) => e.date >= today && e.status !== "cancelled");
  const past = events.filter((e) => e.date < today).reverse();
  const total = events.reduce((a, e) => a + e._count.registrations, 0);

  return (
    <div className="stack">
      <div className="row between"><h1>Welcome, {org.name}</h1><Link className="btn" href="/dashboard/events/new">Create a new event</Link></div>
      <div className="grid g4">
        <div className="card stat"><b>{events.length}</b><span className="muted">Events created</span></div>
        <div className="card stat"><b>{events.filter((e) => e.status === "published").length}</b><span className="muted">Active (published)</span></div>
        <div className="card stat"><b>{total}</b><span className="muted">Total registrations</span></div>
      </div>
      {!events.length ? <div className="empty"><h3>No events yet</h3><p>Create your first event and share its public link in minutes.</p><Link className="btn" href="/dashboard/events/new">Create an event</Link></div> : (
        <div className="grid g2">
          <div><h2>Upcoming events</h2><EventList events={upcoming} /></div>
          <div><h2>Past events</h2><EventList events={past} /></div>
        </div>)}
      <div><h2>Recent registrations</h2>
        {!recent.length ? <div className="empty">No registrations yet. They will show up here.</div> : (
          <div className="card tablewrap"><table><thead><tr><th>Name</th><th>Email</th><th>Event</th><th>When</th></tr></thead><tbody>
            {recent.map((r) => <tr key={r.id}><td>{r.name}</td><td>{r.email}</td><td><Link href={`/dashboard/events/${r.event.id}`}>{r.event.name}</Link></td><td>{fmtDateTime(r.createdAt)}</td></tr>)}
          </tbody></table></div>)}
      </div>
    </div>
  );
}
