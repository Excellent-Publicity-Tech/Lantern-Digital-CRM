// From the CRM's lib/table.ts: one sort shape shared by headers and the Sort menu,
// and the one-string "from~to" date range the toolbar filter writes.
export type SortState<TField extends string> = { field: TField; order: "asc" | "desc" };
export type SortableColumn<TField extends string> = { field: TField; label: string };

const RANGE_SEP = "~";

export function parseDateRange(value: string | undefined) {
  const [from = "", to = ""] = (value ?? "").split(RANGE_SEP);
  return { from: from || undefined, to: to || undefined };
}

export function formatDateRange(from?: string, to?: string) {
  return from || to ? `${from ?? ""}${RANGE_SEP}${to ?? ""}` : undefined;
}
