"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "@/lib/client";
import Msg from "./Msg";

export default function TicketsTab({ event }: any) {
  const r = useRouter();
  const [rows, setRows] = useState<any[]>(event.tickets.map((t: any) => ({ id: t.id, name: t.name, quantity: t.quantity, used: t._count.registrations })));
  const [m, setM] = useState<any>(null);
  const upd = (i: number, k: string, v: any) => setRows(rows.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  async function save() {
    setM(null);
    const res = await call(`/api/events/${event.id}/tickets`, "PUT", rows.map((x) => ({ id: x.id, name: x.name, quantity: Number(x.quantity) })));
    setM(res.ok ? { t: "s", text: "Ticket categories saved." } : { t: "e", text: res.error }); if (res.ok) r.refresh();
  }
  return (
    <div className="card stack">
      <Msg m={m} />
      <p className="muted" style={{ margin: 0 }}>Tickets are free. Categories control who registers and how many seats each has. Set a total event cap and the registration window in <b>Details</b>.</p>
      {rows.map((x, i) => (
        <div className="item row" key={i}>
          <div style={{ flex: 2, minWidth: 160 }}><label>Name</label><input className="input" value={x.name} onChange={(e) => upd(i, "name", e.target.value)} placeholder="e.g. Student pass" /></div>
          <div style={{ flex: 1, minWidth: 100 }}><label>Quantity</label><input className="input" type="number" min={Math.max(1, x.used || 1)} value={x.quantity} onChange={(e) => upd(i, "quantity", e.target.value)} /></div>
          <div className="muted small">{x.used || 0} taken</div>
          <button className="btn danger sm" disabled={x.used > 0 || rows.length === 1} title={x.used > 0 ? "Has registrations" : ""} onClick={() => setRows(rows.filter((_, j) => j !== i))}>Remove</button>
        </div>))}
      <div className="row"><button className="btn secondary" onClick={() => setRows([...rows, { name: "", quantity: 50, used: 0 }])}>Add category</button><button className="btn" onClick={save}>Save tickets</button></div>
    </div>
  );
}
