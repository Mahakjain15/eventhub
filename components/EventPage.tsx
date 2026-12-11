import { FONTS, SECTION_META, DEFAULT_THEME } from "@/lib/sections";
import { fmtDate } from "@/lib/utils";
import RegisterForm from "./RegisterForm";

const yt = (u?: string | null) => { const m = u?.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/); return m ? `https://www.youtube.com/embed/${m[1]}` : null; };

/** Renders the public landing page. Used by /event/[slug] and by the builder's live preview. */
export default function EventPage({ event, sections, fields, state, preview = false }: any) {
  const t = { ...DEFAULT_THEME, ...(event.theme || {}) };
  const style: any = { "--lp-pri": t.primary, "--lp-bg": t.background, "--lp-text": t.text, "--lp-font": FONTS[t.font] || FONTS.sans };
  const video = yt(event.videoUrl);
  return (
    <div className={`lp t-${t.template}`} style={style}>
      <header className="hero" style={event.bannerUrl ? { backgroundImage: `url(${event.bannerUrl})` } : undefined}>
        <div className="wrap">
          {event.logoUrl && <img className="logo" src={event.logoUrl} alt="" />}
          <div style={{ opacity: .9 }}>{event.category}</div>
          <h1>{t.heading || event.name}</h1>
          {t.subheading && <p style={{ fontSize: "1.15rem", margin: 0 }}>{t.subheading}</p>}
          <div className="meta"><span>{fmtDate(event.date)}</span><span>{event.startTime}–{event.endTime}</span><span>{event.mode === "online" ? "Online" : event.venue}</span></div>
          {t.highlights?.length > 0 && <div className="chips">{t.highlights.filter(Boolean).map((h: string, i: number) => <span key={i}>{h}</span>)}</div>}
          <div style={{ marginTop: "1.5rem" }}><a className="btn" style={{ background: "#fff", color: "#14213D", borderColor: "#fff" }} href="#register">Register</a></div>
        </div>
      </header>
      <div className="wrap">
        {sections.filter((s: any) => s.enabled).map((s: any, i: number) => {
          const m = SECTION_META[s.type]; const c = s.content || {};
          if (!c.body && !c.items?.length) return null;
          return (
            <section className="sec" key={s.id || i}>
              <h2>{c.heading || m.label}</h2>
              {c.body && <p className="pre" style={{ margin: 0 }}>{c.body}</p>}
              {c.items?.map((it: any, j: number) => (
                <div className="li" key={j}>
                  {s.type === "schedule" ? <><b>{it.a}</b>{it.b}</> : s.type === "faq" ? <><b>{it.a}</b>{it.b}</> : <><b>{it.a}</b>{it.b && <span style={{ opacity: .8 }}>{it.b}</span>}</>}
                </div>))}
            </section>);
        })}
        {video && <section className="sec"><iframe className="video" src={video} title="Event video" allowFullScreen /></section>}
        {event.images?.length > 0 && <section className="sec"><h2>Gallery</h2><div className="gallery">{event.images.map((src: string, i: number) => <img key={i} src={src} alt={`${event.name} gallery ${i + 1}`} />)}</div></section>}
        <section className="reg" id="register">
          <h2>Register</h2>
          <div className="reg-card"><RegisterForm slug={event.slug} fields={fields} state={state} preview={preview} /></div>
          <p className="small" style={{ opacity: .75, marginTop: "1rem" }}>Organized by {event.organizerName} · {event.contactEmail}</p>
        </section>
      </div>
    </div>
  );
}
