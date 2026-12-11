export default function Msg({ m }: { m: { t: "s" | "e"; text: string } | null }) {
  return m ? <div className={`alert ${m.t}`} role={m.t === "e" ? "alert" : "status"}>{m.text}</div> : null;
}
