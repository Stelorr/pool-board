"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/jobs";
import { SubmitButton } from "../../submit-button";

export function StepForm({ action }: { action: (prev: FormState, formData: FormData) => Promise<FormState> }) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form action={formAction}>
      {state.errors?.form && <p role="alert" className="error">{state.errors.form}</p>}
      <label>
        New step
        <input name="name" defaultValue={state.values?.name ?? ""} required maxLength={200} />
        {state.errors?.name && <small role="alert" className="field-error">{state.errors.name}</small>}
      </label>
      <label className="check">
        <input name="inspection_required" type="checkbox" defaultChecked={state.values?.inspection_required === "on"} />
        Inspection required
      </label>
      <SubmitButton pendingText="Adding…">Add step</SubmitButton>
    </form>
  );
}
