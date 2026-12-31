// Job and step types, allowed values, and server-side input checks.
// The database check constraints are the backstop; these give friendly messages first.

export const POOL_TYPES = ["gunite", "fiberglass", "vinyl_liner", "above_ground"] as const;
export const STATUSES = ["planned", "active", "on_hold", "done"] as const;

export type PoolType = (typeof POOL_TYPES)[number];
export type Status = (typeof STATUSES)[number];

export const POOL_TYPE_LABELS: Record<PoolType, string> = {
  gunite: "Gunite",
  fiberglass: "Fiberglass",
  vinyl_liner: "Vinyl liner",
  above_ground: "Above ground",
};

export const STATUS_LABELS: Record<Status, string> = {
  planned: "Planned",
  active: "Active",
  on_hold: "On hold",
  done: "Done",
};

export type Job = {
  id: string;
  customer: string;
  address: string;
  pool_type: PoolType;
  status: Status;
  permit_approved_on: string | null;
  dig_start_on: string | null;
  created_at: string;
};

export type Step = {
  id: string;
  job_id: string;
  position: number;
  name: string;
  done: boolean;
  inspection_required: boolean;
};

export type Parsed<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };

// What a form action hands back: field errors (plus "form" for a general one), the values to
// keep in the inputs, and whether a save went through.
export type FormState = { errors?: Record<string, string>; values?: Record<string, string>; saved?: boolean };

export const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export function formValues(form: FormData): Record<string, string> {
  return Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;
}

const MAX_TEXT = 200;

function text(form: FormData, field: string, label: string, errors: Record<string, string>) {
  const value = String(form.get(field) ?? "").trim();
  if (!value) errors[field] = `${label} is required.`;
  else if (value.length > MAX_TEXT) errors[field] = `${label} must be ${MAX_TEXT} characters or fewer.`;
  return value;
}

function isRealDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value);
  // Out-of-range parts (month 13) give an Invalid Date; day overflow (Feb 30) rolls into the next month.
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

// Empty means "not set yet". Anything else must be a real calendar date (YYYY-MM-DD).
function date(form: FormData, field: string, label: string, errors: Record<string, string>) {
  const value = String(form.get(field) ?? "").trim();
  if (!value) return null;
  if (!isRealDate(value)) {
    errors[field] = `${label} must be a valid date.`;
    return null;
  }
  return value;
}

export function parseJob(form: FormData) {
  const errors: Record<string, string> = {};
  const customer = text(form, "customer", "Customer", errors);
  const address = text(form, "address", "Address", errors);

  const pool_type = String(form.get("pool_type") ?? "");
  if (!(POOL_TYPES as readonly string[]).includes(pool_type)) errors.pool_type = "Choose a pool type.";
  const status = String(form.get("status") ?? "");
  if (!(STATUSES as readonly string[]).includes(status)) errors.status = "Choose a status.";

  const permit_approved_on = date(form, "permit_approved_on", "Permit approval date", errors);
  const dig_start_on = date(form, "dig_start_on", "Dig start date", errors);
  // ISO dates compare correctly as strings.
  if (dig_start_on && !errors.permit_approved_on) {
    if (!permit_approved_on) errors.dig_start_on = "Add the permit approval date first.";
    else if (dig_start_on < permit_approved_on) errors.dig_start_on = "Dig start can't be before the permit approval date.";
  }

  if (Object.keys(errors).length) return { ok: false, errors } satisfies Parsed<never>;
  return {
    ok: true,
    value: { customer, address, pool_type: pool_type as PoolType, status: status as Status, permit_approved_on, dig_start_on },
  } satisfies Parsed<unknown>;
}

export function parseStep(form: FormData) {
  const errors: Record<string, string> = {};
  const name = text(form, "name", "Step name", errors);
  if (Object.keys(errors).length) return { ok: false, errors } satisfies Parsed<never>;
  return { ok: true, value: { name, inspection_required: form.get("inspection_required") === "on" } } satisfies Parsed<unknown>;
}
