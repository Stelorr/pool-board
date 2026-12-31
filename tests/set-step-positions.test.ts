import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, anon, createUser, signIn } from "./helpers";

let member: SupabaseClient;
let outsider: SupabaseClient;
let userIds: string[] = [];
let jobId: string;
let otherJobId: string;
let a: string, b: string, c: string, other: string;

const stepRows = async (id: string) =>
  (await admin.from("steps").select("id, position, name, done").eq("job_id", id).order("position")).data!;

beforeAll(async () => {
  const m = await createUser("member");
  const o = await createUser("outsider");
  userIds = [m.id, o.id];
  await admin.from("members").insert({ user_id: m.id }).throwOnError();
  member = await signIn(m.email);
  outsider = await signIn(o.email);

  const job = { customer: "Reorder Test", address: "3 Test Lane", pool_type: "gunite" };
  jobId = (await admin.from("jobs").insert(job).select().single().throwOnError()).data!.id;
  otherJobId = (await admin.from("jobs").insert(job).select().single().throwOnError()).data!.id;
  const step = async (job_id: string, position: number, name: string) =>
    (await admin.from("steps").insert({ job_id, position, name }).select().single().throwOnError()).data!.id as string;
  a = await step(jobId, 1, "A");
  b = await step(jobId, 2, "B");
  c = await step(jobId, 3, "C");
  other = await step(otherJobId, 1, "Other job");
});

afterAll(async () => {
  await admin.from("jobs").delete().in("id", [jobId, otherJobId]); // steps cascade
  for (const id of userIds) await admin.auth.admin.deleteUser(id);
});

describe("set_step_positions", () => {
  it("swaps two steps in one go without tripping the unique position", async () => {
    const { error } = await member.rpc("set_step_positions", {
      p_job_id: jobId,
      p_positions: [{ id: a, position: 2 }, { id: b, position: 1 }],
    });
    expect(error).toBeNull();
    expect((await stepRows(jobId)).map((s) => s.name)).toEqual(["B", "A", "C"]);
  });

  it("changes only position: other columns keep the latest values", async () => {
    await admin.from("steps").update({ done: true }).eq("id", b).throwOnError(); // e.g. the helper ticks B meanwhile
    await member.rpc("set_step_positions", { p_job_id: jobId, p_positions: [{ id: b, position: 3 }, { id: c, position: 1 }] });
    const rows = await stepRows(jobId);
    expect(rows.find((s) => s.id === b)).toMatchObject({ name: "B", done: true, position: 3 });
  });

  it("does not bring back a step that was deleted meanwhile", async () => {
    await admin.from("steps").delete().eq("id", c).throwOnError();
    const { error } = await member.rpc("set_step_positions", {
      p_job_id: jobId,
      p_positions: [{ id: c, position: 1 }, { id: a, position: 2 }],
    });
    expect(error).toBeNull();
    const rows = await stepRows(jobId);
    expect(rows.map((s) => s.id)).not.toContain(c);
  });

  it("ignores steps that belong to a different job", async () => {
    await member.rpc("set_step_positions", { p_job_id: jobId, p_positions: [{ id: other, position: 9 }] });
    expect((await stepRows(otherJobId))[0].position).toBe(1);
  });

  it("changes nothing for an outsider and is not callable signed out", async () => {
    const before = await stepRows(jobId);
    await outsider.rpc("set_step_positions", { p_job_id: jobId, p_positions: [{ id: a, position: 7 }] });
    expect(await stepRows(jobId)).toEqual(before);

    const { error } = await anon().rpc("set_step_positions", { p_job_id: jobId, p_positions: [{ id: a, position: 7 }] });
    expect(error).not.toBeNull();
    expect(await stepRows(jobId)).toEqual(before);
  });
});
