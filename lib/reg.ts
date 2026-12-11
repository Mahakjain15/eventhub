/** Single source of truth for "can people register right now, and how many seats are left?" */
export function regState(e: any, counts: Record<string, number>) {
  const now = new Date();
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  let reason = "";
  if (e.status === "closed") reason = "Registrations are closed.";
  else if (e.status !== "published") reason = "This event is not open for registration.";
  else if (e.regStart && now < new Date(e.regStart)) reason = "Registration has not started yet.";
  else if (e.regEnd && now > new Date(e.regEnd)) reason = "Registration has ended.";
  const eventLeft = e.maxRegistrations != null ? Math.max(0, e.maxRegistrations - total) : Infinity;
  const tickets = e.tickets.map((t: any) => ({ id: t.id, name: t.name, quantity: t.quantity, remaining: Math.max(0, Math.min(t.quantity - (counts[t.id] || 0), eventLeft)) }));
  if (!reason && !tickets.some((t: any) => t.remaining > 0)) reason = "Sold out. No seats left.";
  return { open: !reason, reason, tickets, total, eventLeft: eventLeft === Infinity ? null : eventLeft };
}
