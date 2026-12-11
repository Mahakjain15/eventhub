"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "@/lib/client";
import { SECTION_META, defaultSection, DEFAULT_THEME } from "@/lib/sections";
import EventPage from "../EventPage";
import ImageInput from "../ImageInput";
import Msg from "./Msg";

export default function BuilderTab({ event }: any) {
  const r = useRouter();
  const [theme, setTheme] = useState<any>({ ...DEFAULT_THEME, ...event.theme });
  const [banner, setBanner] = useState<string | null>(event.bannerUrl);
  const [images, setImages] = useState<string[]>(Array.isArray(event.images) ? event.images.filter((x: any) => typeof x === "string") : []);
  const [secs, setSecs] = useState<any[]>(event.sections.map((s: any) => ({ type: s.type, enabled: s.enabled, content: { heading: "", body: "", items: [], ...s.content } })));
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [dragged, setDragged] = useState<number | null>(null);
  const [showPrev, setShowPrev] = useState(false);
  const [m, setM] = useState<any>(null); const [busy, setBusy] = useState(false);
  const t = (k: string, v: any) => setTheme({ ...theme, [k]: v });
  const upd = (i: number, p: any) => setSecs(secs.map((s, j) => (j === i ? { ...s, ...p } : s)));
  const updC = (i: number, p: any) => upd(i, { content: { ...secs[i].content, ...p } });
  const move = (i: number, d: number) => { const a = [...secs]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; setSecs(a); setOpenIdx(j); };
  const drop = (i: number) => {
    if (dragged == null || dragged === i) return;
    const a = [...secs];
    const [item] = a.splice(dragged, 1);
    a.splice(i, 0, item);
    setSecs(a);
    setOpenIdx(i);
    setDragged(null);
  };

  async function save() {
    setM(null); setBusy(true);
    const a = await call(`/api/events/${event.id}`, "PATCH", { theme, bannerUrl: banner, images });
    const b = a.ok ? await call(`/api/events/${event.id}/sections`, "PUT", secs) : a;
    setBusy(false); setM(b.ok ? { t: "s", text: "Landing page saved." } : { t: "e", text: b.error }); if (b.ok) r.refresh();
  }
  const preview = (
    <div className="preview"><EventPage preview event={{ ...event, theme, bannerUrl: banner }} sections={secs} fields={event.fields}
      state={{ open: true, reason: "", tickets: event.tickets.map((x: any) => ({ id: x.id, name: x.name, remaining: x.quantity })) }} /></div>);

  return (
    <div className="stack">
      <div className="row between"><Msg m={m} /><div className="row"><button className="btn secondary wide-hide" onClick={() => setShowPrev(!showPrev)}>{showPrev ? "Back to editor" : "Preview page"}</button><button className="btn" disabled={busy} onClick={save}>{busy ? "Saving…" : "Save landing page"}</button></div></div>
      <div className="split wide">
        <div className="stack" style={{ display: showPrev ? "none" : undefined }}>
          <div className="card stack"><h2>Look and feel</h2>
            <div className="grid g2">
              <div><label>Layout</label><select value={theme.template} onChange={(e) => t("template", e.target.value)}><option value="classic">Classic (centered)</option><option value="split">Editorial (left aligned)</option></select></div>
              <div><label>Font</label><select value={theme.font} onChange={(e) => t("font", e.target.value)}><option value="sans">Sans-serif</option><option value="serif">Serif</option><option value="mono">Monospace</option></select></div>
              <div><label>Accent color</label><input type="color" value={theme.primary} onChange={(e) => t("primary", e.target.value)} /></div>
              <div><label>Background</label><input type="color" value={theme.background} onChange={(e) => t("background", e.target.value)} /></div>
              <div><label>Text color</label><input type="color" value={theme.text} onChange={(e) => t("text", e.target.value)} /></div>
            </div>
            <ImageInput label="Banner image" value={banner} onChange={setBanner} />
            <div>
              <label>Gallery images (up to 6)</label>
              {images.map((image, i) => (
                <div className="item" key={i} style={{ marginBottom: ".65rem" }}>
                  <ImageInput label={`Gallery image ${i + 1}`} value={image} onChange={(x) => setImages(images.map((v, j) => j === i ? x || "" : v).filter(Boolean))} />
                  <button type="button" className="btn danger sm" onClick={() => setImages(images.filter((_, j) => j !== i))}>Remove image</button>
                </div>
              ))}
              {images.length < 6 && <ImageInput label="Add gallery image" value={null} onChange={(x) => x && setImages([...images, x])} />}
            </div>
            <div><label>Page heading (blank = event name)</label><input className="input" value={theme.heading} onChange={(e) => t("heading", e.target.value)} /></div>
            <div><label>Subheading</label><input className="input" value={theme.subheading} onChange={(e) => t("subheading", e.target.value)} /></div>
            <div><label>Highlights (one per line, max 8)</label><textarea value={(theme.highlights || []).join("\n")} onChange={(e) => t("highlights", e.target.value.split("\n").slice(0, 8))} /></div>
          </div>
          <div className="card stack"><h2>Sections</h2>
            {secs.map((s, i) => { const meta = SECTION_META[s.type]; return (
              <div className="item stack" key={i} draggable onDragStart={() => setDragged(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => drop(i)} onDragEnd={() => setDragged(null)} style={{ opacity: s.enabled ? 1 : .6 }}>
                <div className="row between"><b>{s.content.heading || meta.label}</b>
                  <div className="row"><button className="btn secondary sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">Up</button><button className="btn secondary sm" disabled={i === secs.length - 1} onClick={() => move(i, 1)} aria-label="Move down">Down</button>
                    <button className="btn secondary sm" onClick={() => setOpenIdx(openIdx === i ? null : i)}>{openIdx === i ? "Close" : "Edit"}</button></div></div>
                {openIdx === i && <div className="stack">
                  <div><label>Section heading</label><input className="input" value={s.content.heading} onChange={(e) => updC(i, { heading: e.target.value })} /></div>
                  {meta.body && <div><label>Text</label><textarea value={s.content.body} onChange={(e) => updC(i, { body: e.target.value })} /></div>}
                  {meta.items && <>{s.content.items.map((it: any, k: number) => (
                    <div className="row" key={k} style={{ alignItems: "flex-start" }}>
                      <input className="input" style={{ flex: 1, minWidth: 120 }} placeholder={meta.items![0]} value={it.a} onChange={(e) => updC(i, { items: s.content.items.map((x: any, y: number) => (y === k ? { ...x, a: e.target.value } : x)) })} />
                      <input className="input" style={{ flex: 2, minWidth: 140 }} placeholder={meta.items![1]} value={it.b} onChange={(e) => updC(i, { items: s.content.items.map((x: any, y: number) => (y === k ? { ...x, b: e.target.value } : x)) })} />
                      <button className="btn danger sm" onClick={() => updC(i, { items: s.content.items.filter((_: any, y: number) => y !== k) })}>×</button></div>))}
                    <div><button className="btn secondary sm" onClick={() => updC(i, { items: [...s.content.items, { a: "", b: "" }] })}>Add item</button></div></>}
                  <div className="row"><label className="opt"><input type="checkbox" checked={s.enabled} onChange={(e) => upd(i, { enabled: e.target.checked })} />Show on page</label>
                    <button className="btn danger sm" onClick={() => { setSecs(secs.filter((_, j) => j !== i)); setOpenIdx(null); }}>Remove section</button></div>
                </div>}
              </div>); })}
            <div className="row"><select style={{ width: "auto" }} id="addsec" defaultValue="">
              <option value="" disabled>Add a section…</option>{Object.entries(SECTION_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
              <button className="btn secondary" onClick={() => { const el = document.getElementById("addsec") as HTMLSelectElement; if (el.value) { setSecs([...secs, defaultSection(el.value)]); setOpenIdx(secs.length); el.value = ""; } }}>Add</button></div>
          </div>
        </div>
        <div className={showPrev ? "" : "prev-col"}>{preview}</div>
      </div>
      <style>{`.wide-hide{display:inline-flex}@media(min-width:1000px){.wide-hide{display:none}}@media(max-width:999px){.prev-col{display:none}}`}</style>
    </div>
  );
}
