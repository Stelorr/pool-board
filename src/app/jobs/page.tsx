import Link from "next/link";
import { POOL_TYPE_LABELS, STATUS_LABELS, type Job } from "@/lib/jobs";
import { createClient } from "@/lib/supabase/server";

export default async function Jobs() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .order("created_at", { ascending: false })
    .order("id");
  if (error) throw error;
  const jobs = data as Job[];

  return (
    <main>
      <div className="row">
        <h1>Jobs</h1>
        <Link className="button" href="/jobs/new">
          Add job
        </Link>
      </div>
      {jobs.length === 0 ? (
        <p>No jobs yet. Add your first job.</p>
      ) : (
        <ul className="list">
          {jobs.map((job) => (
            <li key={job.id}>
              <Link href={`/jobs/${job.id}`}>
                <strong>{job.customer}</strong>
                <span>{job.address}</span>
                <span>
                  {POOL_TYPE_LABELS[job.pool_type]} · {STATUS_LABELS[job.status]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
