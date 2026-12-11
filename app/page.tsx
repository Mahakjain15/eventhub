import Link from "next/link";
import { getOrg } from "@/lib/auth";

export default async function Home() {
  const org = await getOrg();
  return (
    <>
      <header className="topbar"><div className="container"><span className="brand">EventHub</span>
        <div className="row">{org ? <Link className="btn" href="/dashboard">Dashboard</Link> : <><Link className="btn secondary" href="/login">Log in</Link><Link className="btn" href="/signup">Create an account</Link></>}</div></div></header>
      <main className="container hero-home stack">
        <h1>Run your event without writing a line of code</h1>
        <p className="muted" style={{ maxWidth: "52ch", fontSize: "1.1rem" }}>Build a public event page, choose what to ask attendees, set seat limits per ticket and watch registrations arrive. Registration is always free.</p>
        <div className="row"><Link className="btn" href="/signup">Create your first event</Link><Link className="btn secondary" href="/login">I already have an account</Link></div>
        <div className="grid g2" style={{ marginTop: "2.5rem" }}>
          {[["Page builder", "Pick a layout, colors and fonts. Add, hide and reorder sections like schedule, speakers and FAQs, with a live preview."],
            ["Your own form", "Ask for exactly what you need: text, dropdowns, checkboxes, dates and more, each required or optional."],
            ["Seats that count themselves", "Ticket categories with quantities and a total cap. Registration closes by itself when seats or time run out."],
            ["Participants in one place", "Search, filter by ticket or date, and export everything to CSV."]].map(([t, d]) => (
            <div className="card" key={t}><h3>{t}</h3><p className="muted" style={{ margin: 0 }}>{d}</p></div>))}
        </div>
      </main>
    </>
  );
}
