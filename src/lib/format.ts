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
