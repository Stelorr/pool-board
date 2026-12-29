-- Tighten two rules from the first schema migration (already pushed, so this is a new migration).
-- Fails if existing rows break a rule; fix or delete those rows first.

-- Dig start is added when the permit is approved, or later: never before it.
alter table public.jobs drop constraint jobs_check;
alter table public.jobs add constraint jobs_dig_start_after_permit
  check (dig_start_on is null or (permit_approved_on is not null and dig_start_on >= permit_approved_on));

-- Step order: positive and unique per job. Deferred so a reorder can swap values in one transaction.
-- (A deferrable constraint can't be an ON CONFLICT target; upsert steps by id instead.)
alter table public.steps add constraint steps_position_positive check (position > 0);
drop index public.steps_job_id_position_idx;
alter table public.steps add constraint steps_job_id_position_key
  unique (job_id, position) deferrable initially deferred;
