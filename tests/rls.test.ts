import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, anon, createUser, signIn } from "./helpers";

const newJob = { customer: "Test Customer", address: "1 Test Lane", pool_type: "gunite" };

let member: SupabaseClient;
let outsider: SupabaseClient;
let outsiderId: string;
let userIds: string[] = [];
let jobId: string;
let stepId: string;

beforeAll(async () => {
  const m = await createUser("member");
  const o = await createUser("outsider");
  userIds = [m.id, o.id];
  outsiderId = o.id;
  await admin.from("members").insert({ user_id: m.id }).throwOnError();

  const { data: job } = await admin.from("jobs").insert(newJob).select().single().throwOnError();
  jobId = job!.id;
  const { data: step } = await admin
    .from("steps")
    .insert({ job_id: jobId, position: 1, name: "Excavation" })
    .select()
    .single()
    .throwOnError();
  stepId = step!.id;

  member = await signIn(m.email);
  outsider = await signIn(o.email);
});

afterAll(async () => {
  await admin.from("jobs").delete().eq("id", jobId); // steps cascade
  for (const id of userIds) await admin.auth.admin.deleteUser(id); // members cascade
});

describe.each([
  ["a signed-out visitor", () => anon()],
  ["an outsider (signed in, not a member)", () => outsider],
])("%s", (_name, client) => {
  it("reads nothing", async () => {
    for (const table of ["jobs", "steps", "members"]) {
      const { data } = await client().from(table).select();
      expect(data ?? [], table).toEqual([]);
    }
  });

  it("cannot insert a job", async () => {
    const { error } = await client().from("jobs").insert(newJob);
    expect(error).not.toBeNull();
  });

  it("cannot update or delete a job or a step", async () => {
    await client().from("jobs").update({ status: "done" }).eq("id", jobId);
    await client().from("jobs").delete().eq("id", jobId);
    await client().from("steps").update({ done: true }).eq("id", stepId);
    await client().from("steps").delete().eq("id", stepId);

    const { data: job } = await admin.from("jobs").select().eq("id", jobId).single();
    const { data: step } = await admin.from("steps").select().eq("id", stepId).single();
    expect(job?.status).toBe("planned");
    expect(step?.done).toBe(false);
  });

  it("cannot make itself a member", async () => {
    await client().from("members").insert({ user_id: outsiderId });
    const { data } = await admin.from("members").select().eq("user_id", outsiderId);
    expect(data).toEqual([]);
  });
});

describe("a member", () => {
  it("reads the shared job and step", async () => {
    const { data: jobs } = await member.from("jobs").select().eq("id", jobId);
    const { data: steps } = await member.from("steps").select().eq("id", stepId);
    expect(jobs).toHaveLength(1);
    expect(steps).toHaveLength(1);
  });

  it("can create and update a job", async () => {
    const { data: created, error } = await member.from("jobs").insert(newJob).select().single();
    expect(error).toBeNull();
    const { data: updated } = await member
      .from("jobs")
      .update({ status: "active" })
      .eq("id", created!.id)
      .select()
      .single();
    expect(updated?.status).toBe("active");
    await admin.from("jobs").delete().eq("id", created!.id);
  });

  it("cannot add members from the client", async () => {
    const { error } = await member.from("members").insert({ user_id: outsiderId });
    expect(error).not.toBeNull();
  });
});
