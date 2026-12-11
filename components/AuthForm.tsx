"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { call } from "@/lib/client";
import ImageInput from "./ImageInput";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const r = useRouter();
  const [v, setV] = useState<any>({ name: "", email: "", phone: "", password: "", description: "", logoUrl: "" });
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: any) => setV({ ...v, [k]: e.target.value });
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (mode === "signup" && v.password.length < 8) return setError("Password must be at least 8 characters.");
    setBusy(true);
    const res = await call(`/api/auth/${mode}`, "POST", v);
    if (!res.ok) { setBusy(false); return setError(res.error); }
    r.push("/dashboard"); r.refresh();
  }
  return (
    <main className="auth-shell">
      <section className="auth-visual">
        <Link href="/" className="brand"><span className="brand-mark">E</span>EventHub</Link>
        <div className="auth-copy">
          <span className="eyebrow" style={{ color: "#fff", background: "rgba(255,255,255,.12)" }}>{mode === "login" ? "Welcome back" : "Your next event starts here"}</span>
          <h1>{mode === "login" ? "Good events start with a clear plan." : "Turn a bright idea into a live event."}</h1>
          <p>{mode === "login" ? "Pick up where you left off and keep every detail moving." : "Build your page, invite the right people, and watch registrations roll in."}</p>
        </div>
        <span className="auth-note">✦ One workspace. Every detail.</span>
      </section>
      <section className="auth-panel">
        <div className="auth-form-wrap">
          <form className="auth-form stack" onSubmit={submit} noValidate={false}>
            <div><span className="dashboard-accent">{mode === "login" ? "ORGANIZER LOGIN" : "NEW ORGANIZATION"}</span><h1 style={{ marginTop: ".8rem" }}>{mode === "login" ? "Welcome back" : "Create your account"}</h1><p className="muted">{mode === "login" ? "Enter your details to open your workspace." : "A few details and you are ready to create."}</p></div>
            {error && <div className="alert e" role="alert">{error}</div>}
            {mode === "signup" && <div><label htmlFor="name">Organization name</label><input id="name" className="input" required minLength={2} value={v.name} onChange={set("name")} /></div>}
            <div><label htmlFor="email">Email</label><input id="email" className="input" type="email" required value={v.email} onChange={set("email")} /></div>
            {mode === "signup" && <div><label htmlFor="phone">Phone</label><input id="phone" className="input" type="tel" required pattern="\+?[0-9\s\-]{7,15}" title="7–15 digits" value={v.phone} onChange={set("phone")} /></div>}
            <div><label htmlFor="pw">Password</label><input id="pw" className="input" type="password" required minLength={mode === "signup" ? 8 : 1} value={v.password} onChange={set("password")} /></div>
            {mode === "signup" && <>
              <div><label htmlFor="d">Description (optional)</label><textarea id="d" value={v.description} onChange={set("description")} maxLength={1000} /></div>
              <ImageInput label="Logo (optional)" value={v.logoUrl} onChange={(x) => setV({ ...v, logoUrl: x || "" })} max={400} />
            </>}
            <button className="btn accent" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Open my workspace" : "Create account"}</button>
          </form>
          <p className="auth-switch muted small">{mode === "login" ? <>New here? <Link href="/signup">Create an account</Link></> : <>Already registered? <Link href="/login">Log in</Link></>}</p>
        </div>
      </section>
    </main>
  );
}
