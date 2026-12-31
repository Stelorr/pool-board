"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { formValues, isUuid, parseJob, parseStep, type FormState, type Step } from "@/lib/jobs";
import { moveStep } from "@/lib/steps";
import { createClient } from "@/lib/supabase/server";

// Row Level Security is what stops a non-member; these actions still check input on the server.

const GENERIC = "Could not save. Check your connection and try again.";
const NOT_FOUND = "That job no longer exists.";

export async function createJob(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const parsed = parseJob(formData);
  if (!parsed.ok) return { errors: parsed.errors, values };

  const supabase = await createClient();
  const { data, error } = await supabase.from("jobs").insert(parsed.value).select("id").single();
  if (error) return { errors: { form: GENERIC }, values };
  redirect(`/jobs/${data.id}`);
}

export async function updateJob(jobId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  if (!isUuid(jobId)) return { errors: { form: NOT_FOUND }, values };
  const parsed = parseJob(formData);
  if (!parsed.ok) return { errors: parsed.errors, values };

  const supabase = await createClient();
  const { data, error } = await supabase.from("jobs").update(parsed.value).eq("id", jobId).select("id");
  if (error) return { errors: { form: GENERIC }, values };
  if (!data.length) return { errors: { form: NOT_FOUND }, values };
  revalidatePath("/jobs");
  revalidatePath(`/jobs/${jobId}`);
  return { saved: true, values };
}

export async function addStep(jobId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  if (!isUuid(jobId)) return { errors: { form: NOT_FOUND }, values };
  const parsed = parseStep(formData);
  if (!parsed.ok) return { errors: parsed.errors, values };

  const supabase = await createClient();
  const { data: last, error: lastError } = await supabase
    .from("steps")
    .select("position")
    .eq("job_id", jobId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (lastError) return { errors: { form: GENERIC }, values };

  const { error } = await supabase.from("steps").insert({ job_id: jobId, position: (last?.position ?? 0) + 1, ...parsed.value });
  if (error) {
    // 23505: the owner and helper added a step at the same moment and took the same position.
    const form = error.code === "23505" ? "Steps changed while you were adding. Reload and try again." : GENERIC;
    return { errors: { form }, values };
  }
  revalidatePath(`/jobs/${jobId}`);
  return { saved: true }; // no values: the form clears
}

async function patchStep(stepId: string, jobId: string, patch: Partial<Pick<Step, "done" | "inspection_required">>) {
  if (!isUuid(stepId) || !isUuid(jobId)) return;
  const supabase = await createClient();
  const { error } = await supabase.from("steps").update(patch).eq("id", stepId).eq("job_id", jobId);
  if (error) throw error;
  revalidatePath(`/jobs/${jobId}`);
}

export async function setStepDone(stepId: string, jobId: string, done: boolean) {
  await patchStep(stepId, jobId, { done });
}

export async function setStepInspection(stepId: string, jobId: string, inspection_required: boolean) {
  await patchStep(stepId, jobId, { inspection_required });
}

export async function moveStepAction(jobId: string, stepId: string, direction: "up" | "down") {
  if (!isUuid(jobId) || !isUuid(stepId) || (direction !== "up" && direction !== "down")) return;
  const supabase = await createClient();
  const { data, error } = await supabase.from("steps").select("*").eq("job_id", jobId);
  if (error) throw error;
  const steps = data as Step[];

  const newPosition = new Map(moveStep(steps, stepId, direction).map((change) => [change.id, change.position]));
  if (!newPosition.size) return;
  // One upsert by id = one transaction, so the (deferred) unique position check passes at the end.
  // Full rows are sent because an upsert checks NOT NULL columns before it finds the conflict.
  const rows = steps.filter((s) => newPosition.has(s.id)).map((s) => ({ ...s, position: newPosition.get(s.id)! }));
  const { error: upsertError } = await supabase.from("steps").upsert(rows, { onConflict: "id" });
  if (upsertError) throw upsertError;
  revalidatePath(`/jobs/${jobId}`);
}

export async function deleteStep(stepId: string, jobId: string) {
  if (!isUuid(stepId) || !isUuid(jobId)) return;
  const supabase = await createClient();
  const { error } = await supabase.from("steps").delete().eq("id", stepId).eq("job_id", jobId);
  if (error) throw error;
  revalidatePath(`/jobs/${jobId}`);
}
