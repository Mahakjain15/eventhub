"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "@/lib/client";
import { fromLocalInput, toLocalInput } from "@/lib/utils";
import ImageInput from "../ImageInput";
import Msg from "./Msg";

export default function DetailsTab({ event }: any) {
  const r = useRouter();
  const [v, setV] = useState<any>({ ...event, date: event.date.slice(0, 10), contactPhone: event.contactPhone || "", videoUrl: event.videoUrl || "", regStart: toLocalInput(event.regStart), regEnd: toLocalInput(event.regEnd), maxRegistrations: event.maxRegistrations ?? "" });
  const [m, setM] = useState<any>(null); const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: any) => setV({ ...v, [k]: e.target.value });
  async function save(e: React.FormEvent) {
    e.preventDefault(); setM(null);
    if (v.endTime <= v.startTime) return setM({ t: "e", text: "End time must be after start time." });
    if (v.regStart && v.regEnd && v.regEnd <= v.regStart) return setM({ t: "e", text: "Registration end must be after its start." });
    setBusy(true);
    const { name, description, category, date, startTime, endTime, mode, venue, organizerName, contactEmail, contactPhone, bannerUrl, logoUrl, videoUrl } = v;
    const res = await call(`/api/events/${event.id}`, "PATCH", { name, description, category, date, startTime, endTime, mode, venue, organizerName, contactEmail, contactPhone, bannerUrl, logoUrl, videoUrl,
      maxRegistrations: v.maxRegistrations === "" ? null : Number(v.maxRegistrations), regStart: fromLocalInput(v.regStart), regEnd: fromLocalInput(v.regEnd) });
    setBusy(false); setM(res.ok ? { t: "s", text: "Saved." } : { t: "e", text: res.error }); if (res.ok) r.refresh();
  }
  return (
    <form className="card stack" onSubmit={save}>
      <Msg m={m} />
      <div><label>Event name</label><input className="input" required minLength={3} value={v.name} onChange={set("name")} /></div>
      <div><label>Description</label><textarea required minLength={10} value={v.description} onChange={set("description")} /></div>
      <div className="grid g2">
        <div><label>Category</label><input className="input" required value={v.category} onChange={set("category")} /></div>
        <div><label>Date</label><input type="date" className="input" required value={v.date} onChange={set("date")} /></div>
        <div><label>Start time</label><input type="time" className="input" required value={v.startTime} onChange={set("startTime")} /></div>
        <div><label>End time</label><input type="time" className="input" required value={v.endTime} onChange={set("endTime")} /></div>
        <div><label>Format</label><select value={v.mode} onChange={set("mode")}><option value="offline">In person</option><option value="online">Online</option></select></div>
        <div><label>Venue / link</label><input className="input" required value={v.venue} onChange={set("venue")} /></div>
        <div><label>Organizer</label><input className="input" required value={v.organizerName} onChange={set("organizerName")} /></div>
        <div><label>Contact email</label><input type="email" className="input" required value={v.contactEmail} onChange={set("contactEmail")} /></div>
        <div><label>Contact phone</label><input type="tel" className="input" pattern="\+?[0-9\s\-]{7,15}" value={v.contactPhone} onChange={set("contactPhone")} /></div>
        <div><label>Promo video (YouTube)</label><input type="url" className="input" value={v.videoUrl} onChange={set("videoUrl")} /></div>
      </div>
      <div className="grid g2"><ImageInput label="Banner" value={v.bannerUrl} onChange={(x) => setV({ ...v, bannerUrl: x })} /><ImageInput label="Logo" value={v.logoUrl} onChange={(x) => setV({ ...v, logoUrl: x })} max={500} /></div>
      <h2>Registration window</h2>
      <div className="grid g2">
        <div><label>Opens (optional)</label><input type="datetime-local" className="input" value={v.regStart} onChange={set("regStart")} /></div>
        <div><label>Closes (optional)</label><input type="datetime-local" className="input" value={v.regEnd} onChange={set("regEnd")} /></div>
        <div><label>Max registrations for the whole event (optional)</label><input type="number" min={1} className="input" value={v.maxRegistrations} onChange={set("maxRegistrations")} /></div>
      </div>
      <div><button className="btn" disabled={busy}>{busy ? "Saving…" : "Save details"}</button></div>
    </form>
  );
}
