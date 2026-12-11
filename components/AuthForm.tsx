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
    <main className="container narrow">
      <Link href="/" className="brand" style={{ marginBottom: 16 }}>EventHub</Link>
      <form className="card stack" onSubmit={submit} noValidate={false}>
        <h1>{mode === "login" ? "Log in" : "Create your organization"}</h1>
        {error && <div className="alert e" role="alert">{error}</div>}
        {mode === "signup" && <div><label htmlFor="name">Organization name</label><input id="name" className="input" required minLength={2} value={v.name} onChange={set("name")} /></div>}
        <div><label htmlFor="email">Email</label><input id="email" className="input" type="email" required value={v.email} onChange={set("email")} /></div>
        {mode === "signup" && <div><label htmlFor="phone">Phone</label><input id="phone" className="input" type="tel" required pattern="\+?[0-9\s\-]{7,15}" title="7–15 digits" value={v.phone} onChange={set("phone")} /></div>}
        <div><label htmlFor="pw">Password</label><input id="pw" className="input" type="password" required minLength={mode === "signup" ? 8 : 1} value={v.password} onChange={set("password")} /></div>
        {mode === "signup" && <>
          <div><label htmlFor="d">Description (optional)</label><textarea id="d" value={v.description} onChange={set("description")} maxLength={1000} /></div>
          <ImageInput label="Logo (optional)" value={v.logoUrl} onChange={(x) => setV({ ...v, logoUrl: x || "" })} max={400} />
        </>}
        <button className="btn" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}</button>
        <p className="muted small" style={{ margin: 0 }}>{mode === "login" ? <>New here? <Link href="/signup">Create an account</Link></> : <>Already registered? <Link href="/login">Log in</Link></>}</p>
      </form>
    </main>
  );
}
