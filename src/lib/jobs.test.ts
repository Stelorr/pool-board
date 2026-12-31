import { describe, expect, it } from "vitest";
import { isUuid, parseJob, parseStep } from "./jobs";

describe("isUuid", () => {
  it("accepts a uuid and rejects anything else", () => {
    expect(isUuid("00000000-0000-4000-8000-000000000001")).toBe(true);
    expect(isUuid("not-a-uuid")).toBe(false);
    expect(isUuid("")).toBe(false);
  });
});

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};

const valid = { customer: "Maple", address: "1 Example Lane", pool_type: "gunite", status: "planned" };

function errorsOf(result: ReturnType<typeof parseJob>) {
  if (result.ok) throw new Error("expected validation to fail");
  return result.errors;
}

describe("parseJob", () => {
  it("accepts a valid job and trims text", () => {
    const result = parseJob(form({ ...valid, customer: "  Maple  " }));
    expect(result).toEqual({
      ok: true,
      value: { ...valid, customer: "Maple", permit_approved_on: null, dig_start_on: null },
    });
  });

  it("requires customer and address", () => {
    const errors = errorsOf(parseJob(form({ ...valid, customer: "   ", address: "" })));
    expect(Object.keys(errors).sort()).toEqual(["address", "customer"]);
  });

  it("rejects text that is too long", () => {
    expect(errorsOf(parseJob(form({ ...valid, customer: "x".repeat(201) }))).customer).toBeDefined();
  });

  it("rejects an unknown pool type or status", () => {
    const errors = errorsOf(parseJob(form({ ...valid, pool_type: "koi_pond", status: "abandoned" })));
    expect(Object.keys(errors).sort()).toEqual(["pool_type", "status"]);
  });

  it("rejects dates that are not real calendar dates", () => {
    // 2027-13-45, 2027-00-10 and 2027-02-32 used to crash with a RangeError instead of returning an error
    for (const bad of ["2027-02-30", "2027-13-45", "2027-00-10", "2027-02-32", "next week"]) {
      expect(errorsOf(parseJob(form({ ...valid, permit_approved_on: bad }))).permit_approved_on, bad).toBeDefined();
      expect(errorsOf(parseJob(form({ ...valid, dig_start_on: bad }))).dig_start_on, bad).toBeDefined();
    }
  });

  it("rejects a dig start with no permit date", () => {
    expect(errorsOf(parseJob(form({ ...valid, dig_start_on: "2027-03-10" }))).dig_start_on).toBeDefined();
  });

  it("rejects a dig start before the permit date", () => {
    const fields = { ...valid, permit_approved_on: "2027-03-10", dig_start_on: "2027-03-09" };
    expect(errorsOf(parseJob(form(fields))).dig_start_on).toBeDefined();
  });

  it("accepts a dig start on or after the permit date, or a permit alone", () => {
    for (const dig of ["2027-03-10", "2027-04-01", ""]) {
      const result = parseJob(form({ ...valid, permit_approved_on: "2027-03-10", dig_start_on: dig }));
      expect(result.ok).toBe(true);
    }
  });
});

describe("parseStep", () => {
  it("accepts a name and reads the inspection checkbox", () => {
    expect(parseStep(form({ name: " Excavation " }))).toEqual({
      ok: true,
      value: { name: "Excavation", inspection_required: false },
    });
    expect(parseStep(form({ name: "Steel", inspection_required: "on" }))).toEqual({
      ok: true,
      value: { name: "Steel", inspection_required: true },
    });
  });

  it("requires a name", () => {
    expect(parseStep(form({ name: "  " })).ok).toBe(false);
  });
});
