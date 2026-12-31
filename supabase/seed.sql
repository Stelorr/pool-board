-- Fake jobs for local development (runs on `supabase start` / `supabase db reset`; never on `db push`).
-- No real customers: names and addresses are made up.

insert into public.jobs (id, customer, address, pool_type, status, permit_approved_on, dig_start_on) values
  ('00000000-0000-4000-8000-000000000001', 'Maple Residence (fake)', '12 Example Lane', 'gunite', 'active', '2027-02-01', '2027-02-15'),
  ('00000000-0000-4000-8000-000000000002', 'Oak Family (fake)', '48 Sample Road', 'fiberglass', 'planned', null, null),
  ('00000000-0000-4000-8000-000000000003', 'Birch Test Pool (fake)', '7 Placeholder Court', 'vinyl_liner', 'on_hold', '2027-03-10', null);

insert into public.steps (job_id, position, name, done, inspection_required) values
  ('00000000-0000-4000-8000-000000000001', 1, 'Layout and staking', true, false),
  ('00000000-0000-4000-8000-000000000001', 2, 'Excavation', true, false),
  ('00000000-0000-4000-8000-000000000001', 3, 'Steel and plumbing rough-in', false, true),
  ('00000000-0000-4000-8000-000000000001', 4, 'Gunite shoot', false, false),
  ('00000000-0000-4000-8000-000000000001', 5, 'Tile and coping', false, false),
  ('00000000-0000-4000-8000-000000000001', 6, 'Plaster and fill', false, true),
  ('00000000-0000-4000-8000-000000000002', 1, 'Submit permit', false, false),
  ('00000000-0000-4000-8000-000000000002', 2, 'Excavation', false, false),
  ('00000000-0000-4000-8000-000000000002', 3, 'Set shell', false, true),
  ('00000000-0000-4000-8000-000000000003', 1, 'Excavation', false, false),
  ('00000000-0000-4000-8000-000000000003', 2, 'Liner install', false, true);
