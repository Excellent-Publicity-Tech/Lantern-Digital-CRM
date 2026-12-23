const IST = "Asia/Kolkata";

// The CRM's list date: "Dec 10, 2026".
const DATE = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: IST });
const DATE_TIME = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: IST });

export function formatDate(value: string | null | undefined): string {
  return value ? DATE.format(new Date(value)) : "—";
}

export function formatDateTime(value: string | null | undefined): string {
  return value ? DATE_TIME.format(new Date(value)) : "—";
}

const INR = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const INR_SHORT = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

// Indian-style compact rupees: "₹45,000", "₹1.5 L", "₹1.72 Cr".
export function formatInr(value: number | null | undefined): string {
  if (value == null) return "—";
  const abs = Math.abs(value);
  if (abs >= 1e7) return `₹${INR_SHORT.format(value / 1e7)} Cr`;
  if (abs >= 1e5) return `₹${INR_SHORT.format(value / 1e5)} L`;
  return `₹${INR.format(value)}`;
}

// Full rupees with Indian grouping: "₹15,00,000".
export function formatInrFull(value: number | null | undefined): string {
  return value == null ? "—" : `₹${INR.format(value)}`;
}
