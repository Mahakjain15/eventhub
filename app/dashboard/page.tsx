import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireOrg } from "@/lib/auth";
import { fmtDate, fmtDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

function EventList({ events }: { events: any[] }) {
  if (!events.length) return <div className="empty">Nothing here yet.</div>;
  return <div className="stack">{events.map((e) => (
    <Link key={e.id} href={`/dashboard/events/${e.id}`} className="card event-card">
      <div className="event-date"><div><b>{new Date(e.date).toLocaleDateString("en-US", { day: "2-digit" })}</b><span>{new Date(e.date).toLocaleDateString("en-US", { month: "short" })}</span></div></div>
      <div><h3>{e.name}</h3><div className="event-meta">{fmtDate(e.date)} · {e.venue}</div><span className={`badge ${e.status}`} style={{ marginTop: ".55rem" }}>{e.status}</span></div>
      <div className="event-count"><b>{e._count.registrations}</b><span className="muted small">registered</span></div>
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
      <div className="dashboard-head">
        <div><span className="dashboard-accent">ORGANIZER WORKSPACE</span><h1 style={{ marginTop: ".75rem" }}>Welcome, {org.name}</h1><p>Everything is in motion. Here is your event pulse.</p></div>
        <Link className="btn accent" href="/dashboard/events/new">＋ Create a new event</Link>
      </div>
      <div className="grid g4">
        <div className="card stat"><b>{events.length}</b><span className="muted">Events created</span></div>
        <div className="card stat"><b>{events.filter((e) => e.status === "published").length}</b><span className="muted">Live events</span></div>
        <div className="card stat"><b>{total}</b><span className="muted">Total registrations</span></div>
        <div className="card stat"><b>{events.filter((e) => e.status === "draft").length}</b><span className="muted">Ideas in draft</span></div>
      </div>
      {!events.length ? <div className="empty"><h3>Your next great event starts here</h3><p>Create your first event and share its public link in minutes.</p><Link className="btn accent" href="/dashboard/events/new">Create an event</Link></div> : (
        <div className="grid g2">
          <div><div className="section-heading"><h2>Coming up</h2><span className="muted small">{upcoming.length} events</span></div><EventList events={upcoming} /></div>
          <div><div className="section-heading"><h2>Past moments</h2><span className="muted small">{past.length} events</span></div><EventList events={past} /></div>
        </div>)}
      <div><div className="section-heading"><h2>Recent registrations</h2><span className="muted small">Latest activity</span></div>
        {!recent.length ? <div className="empty">No registrations yet. They will show up here.</div> : (
          <div className="card tablewrap"><table><thead><tr><th>Name</th><th>Email</th><th>Event</th><th>When</th></tr></thead><tbody>
            {recent.map((r) => <tr key={r.id}><td>{r.name}</td><td>{r.email}</td><td><Link href={`/dashboard/events/${r.event.id}`}>{r.event.name}</Link></td><td>{fmtDateTime(r.createdAt)}</td></tr>)}
          </tbody></table></div>)}
      </div>
    </div>
  );
}
