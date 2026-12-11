"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "@/lib/client";
import { fmtDate } from "@/lib/utils";

export default function AdminPanel({ admin, organizations, events, totalRegistrations }: any) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState("");

  async function toggleOrganization(id: string, active: boolean) {
    setBusy(id);
    setMessage("");
    const res = await call(`/api/admin/organizations/${id}`, "PATCH", { active });
    setBusy("");
    if (!res.ok) return setMessage(res.error);
    setMessage(active ? "Organization activated." : "Organization deactivated.");
    router.refresh();
  }

  async function takeDown(id: string) {
    if (!confirm("Take down this event? It will no longer be available publicly.")) return;
    setBusy(id);
    setMessage("");
    const res = await call(`/api/admin/events/${id}`, "PATCH", { status: "cancelled" });
    setBusy("");
    if (!res.ok) return setMessage(res.error);
    setMessage("Event taken down.");
    router.refresh();
  }

  async function logout() {
    await call("/api/admin/logout", "POST");
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <main className="container">
      <div className="dashboard-head">
        <div><span className="dashboard-accent">PLATFORM ADMIN</span><h1 style={{ marginTop: ".75rem" }}>Good afternoon, {admin.name}</h1><p>Monitor the whole EventHub platform from one place.</p></div>
        <button className="btn secondary" onClick={logout}>Log out</button>
      </div>
      {message && <div className="alert i" role="status">{message}</div>}
      <div className="grid g4" style={{ marginTop: "1.25rem" }}>
        <div className="card stat"><b>{organizations.length}</b><span className="muted">Organizations</span></div>
        <div className="card stat"><b>{organizations.filter((x: any) => x.active).length}</b><span className="muted">Active organizations</span></div>
        <div className="card stat"><b>{events.length}</b><span className="muted">Events</span></div>
        <div className="card stat"><b>{totalRegistrations}</b><span className="muted">Registrations</span></div>
      </div>
      <div className="section-heading"><h2>Organizations</h2><span className="muted small">Account access</span></div>
      <div className="card tablewrap">
        <table><thead><tr><th>Organization</th><th>Email</th><th>Events</th><th>Status</th><th /></tr></thead><tbody>
          {organizations.map((org: any) => (
            <tr key={org.id}><td><b>{org.name}</b></td><td>{org.email}</td><td>{org._count.events}</td><td><span className={`badge ${org.active ? "published" : "cancelled"}`}>{org.active ? "Active" : "Deactivated"}</span></td><td>
              <button className={`btn ${org.active ? "danger" : "secondary"} sm`} disabled={busy === org.id} onClick={() => toggleOrganization(org.id, !org.active)}>{busy === org.id ? "Saving…" : org.active ? "Deactivate" : "Activate"}</button>
            </td></tr>
          ))}
        </tbody></table>
      </div>
      <div className="section-heading"><h2>All events</h2><span className="muted small">Platform activity</span></div>
      <div className="card tablewrap">
        <table><thead><tr><th>Event</th><th>Organization</th><th>Date</th><th>Status</th><th>Registrations</th><th /></tr></thead><tbody>
          {events.map((event: any) => (
            <tr key={event.id}><td><b>{event.name}</b><div className="muted small">/{event.slug}</div></td><td>{event.org.name}</td><td>{fmtDate(event.date)}</td><td><span className={`badge ${event.status}`}>{event.status}</span></td><td>{event._count.registrations}</td><td>
              {event.status !== "cancelled" && <button className="btn danger sm" disabled={busy === event.id} onClick={() => takeDown(event.id)}>{busy === event.id ? "Saving…" : "Take down"}</button>}
            </td></tr>
          ))}
        </tbody></table>
      </div>
    </main>
  );
}
