import Link from "next/link";
import { notFound } from "next/navigation";
import { isUuid, type Job, type Step } from "@/lib/jobs";
import { createClient } from "@/lib/supabase/server";
import { ConfirmButton } from "../../confirm-button";
import { addStep, deleteStep, moveStepAction, setStepDone, setStepInspection, updateJob } from "../actions";
import { JobForm } from "../job-form";
import { StepForm } from "./step-form";

export default async function JobPage(props: PageProps<"/jobs/[id]">) {
  const { id } = await props.params;
  if (!isUuid(id)) notFound();

  const supabase = await createClient();
  const [jobResult, stepsResult] = await Promise.all([
    supabase.from("jobs").select("*").eq("id", id).maybeSingle(),
    supabase.from("steps").select("*").eq("job_id", id).order("position"),
  ]);
  if (jobResult.error) throw jobResult.error;
  if (stepsResult.error) throw stepsResult.error;
  if (!jobResult.data) notFound();
  const job = jobResult.data as Job;
  const steps = stepsResult.data as Step[];

  return (
    <main>
      <Link href="/jobs">← All jobs</Link>
      <h1>{job.customer}</h1>
      <JobForm action={updateJob.bind(null, job.id)} submitLabel="Save job" job={job} />

      <h2>Steps</h2>
      {steps.length === 0 ? (
        <p>No steps yet. Add the first one below.</p>
      ) : (
        <ol className="steps">
          {steps.map((step, index) => (
            <li key={step.id} className={step.done ? "done" : undefined}>
              <div>
                <strong>{step.name}</strong>
                {step.inspection_required && <span className="badge">Inspection</span>}
                {step.done && <span className="badge">Done</span>}
              </div>
              <div className="actions">
                <form action={setStepDone.bind(null, step.id, job.id, !step.done)}>
                  <button type="submit">{step.done ? "Mark not done" : "Mark done"}</button>
                </form>
                <form action={setStepInspection.bind(null, step.id, job.id, !step.inspection_required)}>
                  <button type="submit">{step.inspection_required ? "No inspection" : "Needs inspection"}</button>
                </form>
                <form action={moveStepAction.bind(null, job.id, step.id, "up")}>
                  <button type="submit" disabled={index === 0} aria-label={`Move ${step.name} up`}>
                    ↑
                  </button>
                </form>
                <form action={moveStepAction.bind(null, job.id, step.id, "down")}>
                  <button type="submit" disabled={index === steps.length - 1} aria-label={`Move ${step.name} down`}>
                    ↓
                  </button>
                </form>
                <form action={deleteStep.bind(null, step.id, job.id)}>
                  <ConfirmButton message={`Delete "${step.name}"?`} label={`Delete ${step.name}`}>
                    Delete
                  </ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ol>
      )}
      <StepForm action={addStep.bind(null, job.id)} />
    </main>
  );
}
