-- RLS policies: written by Stephen.
--
-- Tables (RLS already enabled, no policies yet, so everything is denied):
--   members(user_id)                       who may see the data (owner + helper)
--   jobs(...)                              shared by all members
--   steps(job_id -> jobs, ...)             shared by all members
--
-- tests/rls.test.ts says what must hold: a member can read and write jobs and steps,
-- an outsider (signed in but not in members) reads nothing and writes nothing,
-- and a signed-out visitor reads nothing. members itself should not be writable
-- from the client.
create policy "members manage jobs"
on jobs for all to authenticated
using (exists (select 1 from members
  where user_id = (select auth.uid())))
with check (exists (select 1 from members
  where user_id = (select auth.uid())));

create policy "members manage steps"
on steps for all to authenticated
using (exists (select 1 from members
  where user_id = (select auth.uid())))
with check (exists (select 1 from members
  where user_id = (select auth.uid())));

create policy "read own membership"
on members for select to authenticated
using (user_id = (select auth.uid()));