import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../login/actions";

export default async function JobsLayout({ children }: LayoutProps<"/jobs">) {
  const supabase = await createClient();
  const [{ data: claims }, { data: membership, error }] = await Promise.all([
    supabase.auth.getClaims(),
    // Row Level Security only lets a user see their own members row, so no row means "not a member".
    supabase.from("members").select("user_id").maybeSingle(),
  ]);
  if (error) throw error; // a failed lookup is an error screen, never "no access"
  const email = claims?.claims.email;

  return (
    <>
      <header className="bar">
        <Link href="/jobs">Pool Board</Link>
        <span>{email}</span>
        <form action={signOut}>
          <button type="submit">Sign out</button>
        </form>
      </header>
      {membership ? (
        children
      ) : (
        <main>
          <h1>No access</h1>
          <p>
            You&apos;re signed in as {email}, but this account doesn&apos;t have access to Pool Board. Ask the owner to
            add you.
          </p>
        </main>
      )}
    </>
  );
}
