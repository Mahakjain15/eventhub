"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "@/lib/client";
import Msg from "./tabs/Msg";
import DetailsTab from "./tabs/DetailsTab";
import BuilderTab from "./tabs/BuilderTab";
import FormTab from "./tabs/FormTab";
import TicketsTab from "./tabs/TicketsTab";
import ParticipantsTab from "./tabs/ParticipantsTab";

const TABS: [string, string][] = [["overview", "Overview"], ["participants", "Participants"], ["details", "Details"], ["page", "Landing page"], ["form", "Form"], ["tickets", "Tickets"], ["settings", "Publish & settings"]];

export default function Manager({ event, days, initialTab }: any) {
  const r = useRouter();
  const [tab, setTab] = useState(TABS.some((t) => t[0] === initialTab) ? initialTab : "overview");
  const [m, setM] = useState<any>(null);
  const [slug, setSlug] = useState(event.slug);
  const total = event._count.registrations;
  const origin = typeof window !== "undefined" ? window.location.origin : "";

  async function patch(body: any, ok: string) {
    setM(null);
    const res = await call(`/api/events/${event.id}`, "PATCH", body);
    setM(res.ok ? { t: "s", text: ok } : { t: "e", text: res.error });
    if (res.ok) r.refresh();
  }
  async function del() {
    if (!confirm("Delete this event and all its registrations? This cannot be undone.")) return;
    const res = await call(`/api/events/${event.id}`, "DELETE");
    if (res.ok) { r.push("/dashboard"); r.refresh(); } else setM({ t: "e", text: res.error });
  }
  const maxLeft = event.maxRegistrations != null ? Math.max(0, event.maxRegistrations - total) : null;
  const seatsTotal = event.tickets.reduce((a: number, t: any) => a + t.quantity, 0);
  const perDay: Record<string, number> = {};
  days.forEach((d: any) => { const k = d.createdAt.slice(0, 10); perDay[k] = (perDay[k] || 0) + 1; });
  const dayRows = Object.entries(perDay).slice(-14);
  const peak = Math.max(1, ...dayRows.map((x) => x[1]));

  return (
    <div>
      <div className="row between"><div><h1>{event.name}</h1><span className={`badge ${event.status}`}>{event.status}</span></div>
        {event.status === "published" && <a className="btn secondary" href={`/event/${event.slug}`} target="_blank">Open public page</a>}</div>
      <div className="tabs" role="tablist">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setM(null); }}>{l}</button>)}</div>
      <div className="stack">
        {tab !== "details" && tab !== "page" && tab !== "form" && tab !== "tickets" && <Msg m={m} />}
        {tab === "overview" && <>
          <div className="grid g4">
            <div className="card stat"><b>{total}</b><span className="muted">Registrations</span></div>
            <div className="card stat"><b>{maxLeft ?? Math.max(0, seatsTotal - total)}</b><span className="muted">Seats remaining{event.maxRegistrations != null ? ` (cap ${event.maxRegistrations})` : ""}</span></div>
            <div className="card stat"><b>{seatsTotal}</b><span className="muted">Seats across categories</span></div>
          </div>
          <div className="card"><h2>By ticket category</h2>
            <div className="tablewrap"><table><thead><tr><th>Category</th><th>Registered</th><th>Quantity</th><th>Remaining</th></tr></thead><tbody>
              {event.tickets.map((t: any) => <tr key={t.id}><td>{t.name}</td><td>{t._count.registrations}</td><td>{t.quantity}</td><td>{Math.max(0, t.quantity - t._count.registrations)}</td></tr>)}</tbody></table></div></div>
          <div className="card"><h2>Registrations over time</h2>
            {!dayRows.length ? <p className="muted">No registrations yet.</p> : <div className="row" style={{ alignItems: "flex-end", gap: 6, height: 140 }} role="img" aria-label="Registrations per day">
              {dayRows.map(([d, n]) => <div key={d} title={`${d}: ${n}`} style={{ flex: 1, textAlign: "center", fontSize: 11 }}><div style={{ background: "var(--pri)", height: `${(n / peak) * 100}px`, borderRadius: 4 }} />{d.slice(5)}</div>)}</div>}</div>
        </>}
        {tab === "participants" && <ParticipantsTab event={event} />}
        {tab === "details" && <DetailsTab event={event} />}
        {tab === "page" && <BuilderTab event={event} />}
        {tab === "form" && <FormTab event={event} />}
        {tab === "tickets" && <TicketsTab event={event} />}
        {tab === "settings" && <>
          <div className="card stack"><h2>Status</h2>
            <p className="muted" style={{ margin: 0 }}>Draft events are hidden. Published events are open to anyone with the link. Closed events stay visible but stop taking registrations.</p>
            <div className="row">
              {event.status !== "published" && <button className="btn" onClick={() => patch({ status: "published" }, "Published. Your page is live.")}>Publish</button>}
              {event.status === "published" && <button className="btn secondary" onClick={() => patch({ status: "draft" }, "Unpublished. The page is hidden.")}>Unpublish</button>}
              {event.status === "published" && <button className="btn secondary" onClick={() => patch({ status: "closed" }, "Registrations closed.")}>Close registrations</button>}
              {event.status === "closed" && <button className="btn secondary" onClick={() => patch({ status: "published" }, "Registrations reopened.")}>Reopen</button>}
              {event.status !== "cancelled" && <button className="btn danger" onClick={() => confirm("Cancel this event? The public page will be hidden.") && patch({ status: "cancelled" }, "Event cancelled.")}>Cancel event</button>}
            </div></div>
          <div className="card stack"><h2>Public link</h2>
            <div className="row" style={{ flexWrap: "nowrap" }}><span className="muted" style={{ whiteSpace: "nowrap" }}>{origin}/event/</span><input className="input" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} aria-label="Event URL slug" /></div>
            <div className="row"><button className="btn secondary" onClick={() => patch({ slug }, "Public link updated.")}>Save link</button>
              <button className="btn secondary" onClick={() => navigator.clipboard?.writeText(`${origin}/event/${event.slug}`).then(() => setM({ t: "s", text: "Link copied." }))}>Copy link</button></div></div>
          <div className="card stack"><h2>Danger zone</h2><div><button className="btn danger" onClick={del}>Delete event</button></div></div>
        </>}
      </div>
    </div>
  );
}
