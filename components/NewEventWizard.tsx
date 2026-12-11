"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "@/lib/client";
import ImageInput from "./ImageInput";

const CATS = ["Conference", "Workshop", "Hackathon", "Meetup", "Fest", "Webinar", "Sports", "Other"];

export default function NewEventWizard() {
  const r = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const [v, setV] = useState<any>({ name: "", description: "", category: "Conference", date: "", startTime: "10:00", endTime: "17:00", mode: "offline", venue: "", organizerName: "", contactEmail: "", contactPhone: "", bannerUrl: null, logoUrl: null, videoUrl: "" });
  const set = (k: string) => (e: any) => setV({ ...v, [k]: e.target.value });
  const forms: any[] = [];
  async function next(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (step < 2) return setStep(step + 1);
    if (v.endTime <= v.startTime) { setStep(0); return setError("End time must be after start time."); }
    setBusy(true);
    const res = await call("/api/events", "POST", v);
    if (!res.ok) { setBusy(false); return setError(res.error); }
    r.push(`/dashboard/events/${res.data.id}?tab=page`);
  }
  return (
    <div className="narrow" style={{ maxWidth: 640 }}>
      <h1>Create an event</h1>
      <div className="steps" aria-label={`Step ${step + 1} of 3`}>{[0, 1, 2].map((i) => <span key={i} className={i <= step ? "on" : ""} />)}</div>
      <form className="card stack" onSubmit={next}>
        {error && <div className="alert e" role="alert">{error}</div>}
        {step === 0 && <>
          <h2>The basics</h2>
          <div><label htmlFor="n">Event name</label><input id="n" className="input" required minLength={3} value={v.name} onChange={set("name")} /></div>
          <div><label htmlFor="d">Description</label><textarea id="d" required minLength={10} value={v.description} onChange={set("description")} /></div>
          <div className="grid g2">
            <div><label htmlFor="c">Category</label><select id="c" value={v.category} onChange={set("category")}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label htmlFor="dt">Date</label><input id="dt" type="date" className="input" required value={v.date} onChange={set("date")} /></div>
            <div><label htmlFor="s">Start time</label><input id="s" type="time" className="input" required value={v.startTime} onChange={set("startTime")} /></div>
            <div><label htmlFor="e">End time</label><input id="e" type="time" className="input" required value={v.endTime} onChange={set("endTime")} /></div>
          </div></>}
        {step === 1 && <>
          <h2>Where and who</h2>
          <div><label>Format</label>{["offline", "online"].map((m) => <label className="opt" key={m}><input type="radio" checked={v.mode === m} onChange={() => setV({ ...v, mode: m })} />{m === "offline" ? "In person" : "Online"}</label>)}</div>
          <div><label htmlFor="v">{v.mode === "online" ? "Meeting link or platform" : "Venue / location"}</label><input id="v" className="input" required value={v.venue} onChange={set("venue")} /></div>
          <div><label htmlFor="o">Organizer name</label><input id="o" className="input" required value={v.organizerName} onChange={set("organizerName")} /></div>
          <div className="grid g2">
            <div><label htmlFor="ce">Contact email</label><input id="ce" type="email" className="input" required value={v.contactEmail} onChange={set("contactEmail")} /></div>
            <div><label htmlFor="cp">Contact phone (optional)</label><input id="cp" type="tel" className="input" pattern="\+?[0-9\s\-]{7,15}" value={v.contactPhone} onChange={set("contactPhone")} /></div>
          </div></>}
        {step === 2 && <>
          <h2>Images</h2>
          <ImageInput label="Event banner" value={v.bannerUrl} onChange={(x) => setV({ ...v, bannerUrl: x })} />
          <ImageInput label="Event logo" value={v.logoUrl} onChange={(x) => setV({ ...v, logoUrl: x })} max={500} />
          <div><label htmlFor="vu">Promotional video link (optional, YouTube)</label><input id="vu" type="url" className="input" value={v.videoUrl} onChange={set("videoUrl")} placeholder="https://www.youtube.com/watch?v=…" /></div></>}
        <div className="row between">
          {step > 0 ? <button type="button" className="btn secondary" onClick={() => setStep(step - 1)}>Back</button> : <span />}
          <button className="btn" disabled={busy}>{step < 2 ? "Continue" : busy ? "Creating…" : "Create event"}</button>
        </div>
      </form>
    </div>
  );
}
