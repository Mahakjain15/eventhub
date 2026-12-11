"use client";
import { useEffect, useState } from "react";
import { fmtDateTime } from "@/lib/utils";

export default function ParticipantsTab({ event }: any) {
  const [f, setF] = useState({ q: "", ticket: "", from: "", to: "" });
  const [rows, setRows] = useState<any[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState("");
  const qs = (extra = "") => new URLSearchParams({ ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)), ...(extra ? { format: extra } : {}) }).toString();

  useEffect(() => {
    const t = setTimeout(async () => {
      setError("");
      const res = await fetch(`/api/events/${event.id}/registrations?${qs()}`);
      if (!res.ok) return setError((await res.json().catch(() => ({}))).error || "Could not load participants.");
      setRows(await res.json());
    }, 250);
    return () => clearTimeout(t);
  }, [f]);

  return (
    <div className="stack">
      <div className="card grid g4">
        <div><label>Search</label><input className="input" placeholder="Name, email or phone" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /></div>
        <div><label>Ticket</label><select value={f.ticket} onChange={(e) => setF({ ...f, ticket: e.target.value })}><option value="">All</option>{event.tickets.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
        <div><label>From</label><input type="date" className="input" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /></div>
        <div><label>To</label><input type="date" className="input" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></div>
      </div>
      <div className="row between"><span className="muted">{rows ? `${rows.length} participant${rows.length === 1 ? "" : "s"}` : "Loading…"}</span>
        <a className="btn secondary" href={`/api/events/${event.id}/registrations?${qs("csv")}`}>Export CSV</a></div>
      {error && <div className="alert e" role="alert">{error}</div>}
      {rows && !rows.length ? <div className="empty">No participants match. Once people register they will appear here.</div> : rows && (
        <div className="card tablewrap"><table><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Ticket</th><th>Registered</th><th /></tr></thead><tbody>
          {rows.map((x) => (<>
            <tr key={x.id}><td>{x.code}</td><td>{x.name}</td><td>{x.email}</td><td>{x.phone || "-"}</td><td>{x.ticket.name}</td><td>{fmtDateTime(x.createdAt)}</td><td><button className="btn secondary sm" onClick={() => setOpen(open === x.id ? null : x.id)}>{open === x.id ? "Hide" : "Details"}</button></td></tr>
            {open === x.id && <tr key={x.id + "d"}><td colSpan={7}><div className="grid g2">{event.fields.map((fl: any) => <div key={fl.key}><span className="muted small">{fl.label}</span><div>{Array.isArray(x.answers?.[fl.key]) ? x.answers[fl.key].join(", ") : x.answers?.[fl.key] ?? "-"}</div></div>)}</div></td></tr>}
          </>))}
        </tbody></table></div>)}
    </div>
  );
}
