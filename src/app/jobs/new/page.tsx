import { createJob } from "../actions";
import { JobForm } from "../job-form";

export default function NewJob() {
  return (
    <main>
      <h1>Add job</h1>
      <JobForm action={createJob} submitLabel="Add job" />
    </main>
  );
}
