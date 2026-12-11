"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "@/lib/client";
import { validateAnswers } from "@/lib/formValidate";

export default function RegisterForm({ slug, fields, state, preview }: any) {
  const router = useRouter();
  const [ticket, setTicket] = useState("");
  const [a, setA] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  if (!state.open) return <div className="alert i" role="status">{state.reason}</div>;

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (preview) return setError("This is a preview. Publish the event to accept registrations.");
    if (!ticket) return setError("Choose a ticket category.");
    const v = validateAnswers(fields, a); setErrors(v.errors);
    if (Object.keys(v.errors).length) return setError("Please fix the highlighted fields.");
    setBusy(true);
    const res = await call(`/api/public/${slug}/register`, "POST", { ticketCategoryId: ticket, answers: a });
    if (!res.ok) { setBusy(false); if (res.data.errors) setErrors(res.data.errors); return setError(res.error); }
    router.push(`/event/${slug}/confirmation/${res.data.code}`);
  }
  const set = (k: string, v: any) => setA({ ...a, [k]: v });
  const setFile = (k: string, file?: File) => {
    if (!file) return set(k, "");
    if (file.size > 1_000_000) return setError("File is too large. Choose a file smaller than 1 MB.");
    const reader = new FileReader();
    reader.onload = () => set(k, reader.result);
    reader.onerror = () => setError("Could not read that file. Please choose it again.");
    reader.readAsDataURL(file);
  };
  return (
    <form onSubmit={submit} noValidate className="stack">
      {error && <div className="alert e" role="alert">{error}</div>}
      <div role="radiogroup" aria-label="Ticket category">
        <label>Ticket category</label>
        {state.tickets.map((t: any) => (
          <label key={t.id} className={`tk ${t.remaining < 1 ? "off" : ""}`}>
            <input type="radio" name="ticket" disabled={t.remaining < 1} checked={ticket === t.id} onChange={() => setTicket(t.id)} />
            {t.name}<small>{t.remaining < 1 ? "Sold out" : `${t.remaining} seat${t.remaining === 1 ? "" : "s"} left`}</small>
          </label>))}
      </div>
      {fields.map((f: any) => {
        const id = `f-${f.key}`, opts: string[] = f.options || [], v = a[f.key];
        return (
          <div key={f.key}>
            <label htmlFor={id}>{f.label}{f.required && <span aria-hidden> *</span>}</label>
            {f.type === "file" ? <input id={id} className="input" type="file" onChange={(e) => setFile(f.key, e.target.files?.[0])} />
              : f.type === "textarea" ? <textarea id={id} value={v || ""} onChange={(e) => set(f.key, e.target.value)} />
              : f.type === "dropdown" ? <select id={id} value={v || ""} onChange={(e) => set(f.key, e.target.value)}><option value="">Select…</option>{opts.map((o) => <option key={o}>{o}</option>)}</select>
              : f.type === "radio" ? opts.map((o) => <label className="opt" key={o}><input type="radio" name={id} checked={v === o} onChange={() => set(f.key, o)} />{o}</label>)
              : f.type === "checkbox" ? opts.map((o) => <label className="opt" key={o}><input type="checkbox" checked={(v || []).includes(o)} onChange={(e) => set(f.key, e.target.checked ? [...(v || []), o] : (v || []).filter((x: string) => x !== o))} />{o}</label>)
              : <input id={id} className="input" type={f.type === "phone" ? "tel" : f.type === "textarea" ? "text" : f.type} value={v || ""} onChange={(e) => set(f.key, e.target.value)} />}
            {errors[f.key] && <div className="err" role="alert">{errors[f.key]}</div>}
          </div>);
      })}
      <button className="btn" disabled={busy}>{busy ? "Registering…" : "Complete registration"}</button>
    </form>
  );
}
