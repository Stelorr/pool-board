import { afterAll, describe, expect, it } from "vitest";
import { admin } from "./helpers";

// Constraint checks run as the service role: it skips RLS but not table constraints.
const base = { customer: "Schema Test", address: "2 Test Lane", pool_type: "gunite" };
const jobIds: string[] = [];

async function insertJob(extra: Record<string, unknown> = {}) {
  const result = await admin.from("jobs").insert({ ...base, ...extra }).select().maybeSingle();
  if (result.data) jobIds.push(result.data.id);
  return result;
}

afterAll(async () => {
  await admin.from("jobs").delete().in("id", jobIds); // steps cascade
});

describe("jobs", () => {
  it("rejects a dig start with no permit date", async () => {
    const { error } = await insertJob({ dig_start_on: "2027-03-10" });
    expect(error?.code).toBe("23514");
  });

  it("rejects a dig start before the permit date", async () => {
    const { error } = await insertJob({ permit_approved_on: "2027-03-10", dig_start_on: "2027-03-01" });
    expect(error?.code).toBe("23514");
  });

  it("accepts a dig start on or after the permit date", async () => {
    expect((await insertJob({ permit_approved_on: "2027-03-10", dig_start_on: "2027-03-10" })).error).toBeNull();
    expect((await insertJob({ permit_approved_on: "2027-03-10", dig_start_on: "2027-04-01" })).error).toBeNull();
    expect((await insertJob({ permit_approved_on: "2027-03-10" })).error).toBeNull();
  });

  it("rejects an unknown pool type or status", async () => {
    expect((await insertJob({ pool_type: "koi_pond" })).error?.code).toBe("23514");
    expect((await insertJob({ status: "abandoned" })).error?.code).toBe("23514");
  });
});

describe("steps", () => {
  it("rejects a duplicate or non-positive position within a job", async () => {
    const { data: job } = await insertJob();
    const step = (position: number) =>
      admin.from("steps").insert({ job_id: job!.id, position, name: "Step" });

    expect((await step(1)).error).toBeNull();
    expect((await step(1)).error?.code).toBe("23505");
    expect((await step(0)).error?.code).toBe("23514");
    expect((await step(2)).error).toBeNull();
  });
});
