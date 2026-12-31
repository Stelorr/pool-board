"use client";

import { useActionState } from "react";
import { POOL_TYPES, POOL_TYPE_LABELS, STATUSES, STATUS_LABELS, type FormState, type Job } from "@/lib/jobs";
import { SubmitButton } from "../submit-button";

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  job?: Job; // present when editing: also shows the permit and dig dates
};

export function JobForm({ action, submitLabel, job }: Props) {
  const [state, formAction] = useActionState(action, {});
  const value = (field: keyof Job) => state.values?.[field] ?? job?.[field] ?? "";
  const error = (field: string) =>
    state.errors?.[field] && (
      <small role="alert" className="field-error">
        {state.errors[field]}
      </small>
    );

  return (
    <form action={formAction}>
      {state.errors?.form && <p role="alert" className="error">{state.errors.form}</p>}
      {state.saved && <p role="status">Saved.</p>}
      <label>
        Customer
        <input name="customer" defaultValue={value("customer")} required maxLength={200} />
        {error("customer")}
      </label>
      <label>
        Address
        <input name="address" defaultValue={value("address")} required maxLength={200} autoComplete="street-address" />
        {error("address")}
      </label>
      <label>
        Pool type
        <select name="pool_type" defaultValue={value("pool_type")} required>
          <option value="">Choose…</option>
          {POOL_TYPES.map((type) => (
            <option key={type} value={type}>{POOL_TYPE_LABELS[type]}</option>
          ))}
        </select>
        {error("pool_type")}
      </label>
      <label>
        Status
        <select name="status" defaultValue={value("status") || "planned"} required>
          {STATUSES.map((status) => (
            <option key={status} value={status}>{STATUS_LABELS[status]}</option>
          ))}
        </select>
        {error("status")}
      </label>
      {job && (
        <>
          <label>
            Permit approval date
            <input name="permit_approved_on" type="date" defaultValue={value("permit_approved_on")} />
            {error("permit_approved_on")}
          </label>
          <label>
            Dig start date
            <input name="dig_start_on" type="date" defaultValue={value("dig_start_on")} />
            {error("dig_start_on")}
          </label>
        </>
      )}
      <SubmitButton pendingText="Saving…">{submitLabel}</SubmitButton>
    </form>
  );
}
