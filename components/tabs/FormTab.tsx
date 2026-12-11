"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "@/lib/client";
import Msg from "./Msg";

const TYPES = ["text", "textarea", "email", "phone", "number", "dropdown", "radio", "checkbox", "date", "file"];
const LABEL: any = { text: "Short text", textarea: "Long text", email: "Email", phone: "Phone", number: "Number", dropdown: "Dropdown", radio: "Radio", checkbox: "Checkbox", date: "Date", file: "File upload" };
const PRESETS = ["College / University", "Course / Branch", "Year of study", "Company", "Designation", "Age", "Gender", "Address"];

export default function FormTab({ event }: any) {
  const r = useRouter();
  const [rows, setRows] = useState<any[]>(event.fields.map((f: any) => ({ label: f.label, type: f.type, required: f.required, options: f.options || [], rules: f.rules || {} })));
  const [dragged, setDragged] = useState<number | null>(null);
  const [m, setM] = useState<any>(null);
  const upd = (i: number, p: any) => setRows(rows.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const move = (i: number, d: number) => { const a = [...rows]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; setRows(a); };
  const drop = (i: number) => {
    if (dragged == null || dragged === i) return;
    const a = [...rows];
    const [item] = a.splice(dragged, 1);
    a.splice(i, 0, item);
    setRows(a);
    setDragged(null);
  };
  const add = (label = "", type = "text") => setRows([...rows, { label, type, required: false, options: type === "dropdown" ? ["Option 1"] : [], rules: {} }]);
  async function save() {
    setM(null);
    const res = await call(`/api/events/${event.id}/fields`, "PUT", rows.map((x) => ({ ...x, options: ["dropdown", "radio", "checkbox"].includes(x.type) ? x.options.filter(Boolean) : [] })));
    setM(res.ok ? { t: "s", text: "Registration form saved." } : { t: "e", text: res.error }); if (res.ok) r.refresh();
  }
  return (
    <div className="card stack">
      <Msg m={m} />
      <p className="muted" style={{ margin: 0 }}>This form appears on your public page. Keep an email field so confirmations can be sent.</p>
      <div className="row"><span className="small muted">Quick add:</span>{PRESETS.filter((p) => !rows.some((x) => x.label === p)).map((p) => <button key={p} className="btn secondary sm" onClick={() => add(p, p === "Age" ? "number" : p === "Gender" ? "dropdown" : p === "Address" ? "textarea" : "text")}>{p}</button>)}</div>
      {rows.map((x, i) => {
        const hasOpts = ["dropdown", "radio", "checkbox"].includes(x.type);
        return (
          <div className="item stack" key={i} draggable onDragStart={() => setDragged(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => drop(i)} onDragEnd={() => setDragged(null)}>
            <div className="row">
              <div style={{ flex: 2, minWidth: 160 }}><label>Label</label><input className="input" value={x.label} onChange={(e) => upd(i, { label: e.target.value })} /></div>
              <div style={{ flex: 1, minWidth: 130 }}><label>Type</label><select value={x.type} onChange={(e) => upd(i, { type: e.target.value, options: ["dropdown", "radio", "checkbox"].includes(e.target.value) && !x.options.length ? ["Option 1"] : x.options })}>{TYPES.map((t) => <option key={t} value={t}>{LABEL[t]}</option>)}</select></div>
              <label className="opt" style={{ marginTop: 18 }}><input type="checkbox" checked={x.required} onChange={(e) => upd(i, { required: e.target.checked })} />Required</label>
            </div>
            {hasOpts && <div><label>Options (one per line)</label><textarea value={x.options.join("\n")} onChange={(e) => upd(i, { options: e.target.value.split("\n") })} /></div>}
            {["text", "textarea"].includes(x.type) && <div className="row"><input className="input" style={{ width: 120 }} type="number" placeholder="Min length" value={x.rules.minLength ?? ""} onChange={(e) => upd(i, { rules: { ...x.rules, minLength: e.target.value } })} /><input className="input" style={{ width: 120 }} type="number" placeholder="Max length" value={x.rules.maxLength ?? ""} onChange={(e) => upd(i, { rules: { ...x.rules, maxLength: e.target.value } })} /></div>}
            {x.type === "number" && <div className="row"><input className="input" style={{ width: 120 }} type="number" placeholder="Min value" value={x.rules.min ?? ""} onChange={(e) => upd(i, { rules: { ...x.rules, min: e.target.value } })} /><input className="input" style={{ width: 120 }} type="number" placeholder="Max value" value={x.rules.max ?? ""} onChange={(e) => upd(i, { rules: { ...x.rules, max: e.target.value } })} /></div>}
            <div className="row"><button className="btn secondary sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">Up</button><button className="btn secondary sm" disabled={i === rows.length - 1} onClick={() => move(i, 1)} aria-label="Move down">Down</button><button className="btn danger sm" disabled={rows.length === 1} onClick={() => setRows(rows.filter((_, j) => j !== i))}>Remove</button></div>
          </div>);
      })}
      <div className="row"><button className="btn secondary" onClick={() => add()}>Add custom field</button><button className="btn" onClick={save}>Save form</button></div>
    </div>
  );
}
