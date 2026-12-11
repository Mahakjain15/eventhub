"use client";
import { useState } from "react";

/** Picks an image, downsizes it in the browser and returns a data URL (stored in Postgres, so it works on any host). */
export default function ImageInput({ label, value, onChange, max = 1400 }: { label: string; value?: string | null; onChange: (v: string | null) => void; max?: number }) {
  const [err, setErr] = useState("");
  function pick(f?: File) {
    setErr("");
    if (!f) return;
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(f.type)) return setErr("Use a PNG, JPG, WEBP or GIF image.");
    if (f.size > 8_000_000) return setErr("Image is too large (max 8 MB).");
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = img.width * s; c.height = img.height * s;
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      onChange(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => setErr("Could not read that image.");
    img.src = URL.createObjectURL(f);
  }
  return (
    <div>
      <label>{label}</label>
      {value && <img src={value} alt="" style={{ maxHeight: 90, maxWidth: "100%", borderRadius: 8, display: "block", marginBottom: 6 }} />}
      <div className="row">
        <input className="input" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => pick(e.target.files?.[0])} />
        {value && <button type="button" className="btn secondary sm" onClick={() => onChange(null)}>Remove</button>}
      </div>
      {err && <div className="err">{err}</div>}
    </div>
  );
}
