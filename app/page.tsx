import Link from "next/link";
import { getOrg } from "@/lib/auth";

export default async function Home() {
  const org = await getOrg();
  return (
    <>
      <header className="topbar">
        <div className="container">
          <Link className="brand" href="/"><span className="brand-mark">E</span>EventHub</Link>
          <div className="row">
            {org ? <Link className="btn" href="/dashboard">Open dashboard</Link> : <><Link className="btn secondary" href="/login">Log in</Link><Link className="btn accent" href="/signup">Start creating</Link></>}
          </div>
        </div>
      </header>
      <main className="container hero-home">
        <div className="home-grid">
          <div>
            <span className="eyebrow">Built for memorable events</span>
            <h1>Make your next event <em>unmissable.</em></h1>
            <p className="lead">Create a beautiful event page, collect the right details, and manage every registration from one focused workspace.</p>
            <div className="row" style={{ marginTop: "1.5rem" }}>
              <Link className="btn accent" href="/signup">Create your first event</Link>
              <Link className="btn secondary" href="/login">I already have an account</Link>
            </div>
          </div>
          <div className="home-preview" aria-hidden="true">
            <div className="preview-window">
              <div className="preview-toolbar"><i /><i /><i /></div>
              <div className="preview-body">
                <div className="preview-hero"><span className="preview-pill">LIVE EVENT</span><strong>Future Makers 2027</strong><span>Ideas, people &amp; a little magic.</span></div>
                <div className="preview-row"><span><b>Registration</b><br /><small className="muted">Your details, one simple form</small></span><span className="preview-pill">OPEN</span></div>
                <div className="preview-row"><span><b>Seats</b><br /><small className="muted">Live availability</small></span><b>84 left</b></div>
              </div>
            </div>
            <div className="float-card">+ 128 registrations this week</div>
          </div>
        </div>
        <div className="feature-grid">
          {[
            ["01", "Page builder", "Shape a landing page with layouts, colors, sections and a live preview."],
            ["02", "Smart forms", "Ask exactly what you need with flexible fields and validation."],
            ["03", "Live seat limits", "Ticket quantities and event caps update automatically."],
            ["04", "One clear hub", "Search participants, track activity and export to CSV."],
          ].map(([n, t, d]) => (
            <div className="card feature-card" key={n}><span className="number">{n}</span><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </main>
    </>
  );
}
