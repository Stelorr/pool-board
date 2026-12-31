-- Reorder steps: change only `position`, for the listed steps of one job, in a single statement.
--
-- p_positions is a JSON array like [{"id": "<step uuid>", "position": 2}, ...].
-- One statement is one transaction, so the deferred unique (job_id, position) holds until the end.
-- It only updates rows that still exist and never touches other columns, so a step deleted in
-- the meantime stays deleted and a concurrent "done" change is not reverted.
-- security invoker: Row Level Security applies as the caller, so only members change anything.

create function public.set_step_positions(p_job_id uuid, p_positions jsonb)
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.steps as s
  set position = c.position
  from jsonb_to_recordset(p_positions) as c (id uuid, position int)
  where s.id = c.id and s.job_id = p_job_id;
$$;

revoke execute on function public.set_step_positions(uuid, jsonb) from public, anon;
grant execute on function public.set_step_positions(uuid, jsonb) to authenticated;
