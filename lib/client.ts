export async function call(url: string, method: string, body?: any) {
  try {
    const res = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data, error: res.ok ? "" : data.error || "Something went wrong. Please try again." };
  } catch { return { ok: false, data: {} as any, error: "Network error. Check your connection and try again." }; }
}
