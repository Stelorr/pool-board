import Link from "next/link";

export default function JobNotFound() {
  return (
    <main>
      <h1>Job not found</h1>
      <p>This job doesn&apos;t exist or was removed.</p>
      <Link href="/jobs">Back to jobs</Link>
    </main>
  );
}
