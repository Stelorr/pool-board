import { describe, expect, it } from "vitest";
import { moveStep, type StepOrder } from "./steps";

const s = (id: string, position: number): StepOrder => ({ id, position });
const byId = (rows: StepOrder[]) => [...rows].sort((a, b) => a.id.localeCompare(b.id));

// What the list looks like after the returned changes are saved.
function apply(steps: StepOrder[], changes: StepOrder[]) {
  const next = new Map(changes.map((row) => [row.id, row.position]));
  return steps.map((row) => s(row.id, next.get(row.id) ?? row.position));
}
const orderOf = (steps: StepOrder[]) => [...steps].sort((a, b) => a.position - b.position).map((row) => row.id);

describe("moveStep", () => {
  const list = [s("a", 1), s("b", 2), s("c", 3)];

  it("moves a middle step up", () => {
    expect(byId(moveStep(list, "b", "up"))).toEqual([s("a", 2), s("b", 1)]);
  });

  it("moves a middle step down", () => {
    expect(byId(moveStep(list, "b", "down"))).toEqual([s("b", 3), s("c", 2)]);
  });

  it("moves the last step up and the first step down", () => {
    expect(byId(moveStep(list, "c", "up"))).toEqual([s("b", 3), s("c", 2)]);
    expect(byId(moveStep(list, "a", "down"))).toEqual([s("a", 2), s("b", 1)]);
  });

  it("changes nothing for the first step up or the last step down", () => {
    expect(moveStep(list, "a", "up")).toEqual([]);
    expect(moveStep(list, "c", "down")).toEqual([]);
  });

  it("changes nothing for an unknown id, a single step or an empty list", () => {
    expect(moveStep(list, "nope", "up")).toEqual([]);
    expect(moveStep([s("a", 1)], "a", "down")).toEqual([]);
    expect(moveStep([], "a", "up")).toEqual([]);
  });

  it("works when the input is not sorted", () => {
    const shuffled = [s("c", 3), s("a", 1), s("b", 2)];
    expect(byId(moveStep(shuffled, "a", "down"))).toEqual([s("a", 2), s("b", 1)]);
  });

  it("closes gaps left by deleted steps (renumbers 1..n)", () => {
    // positions 2, 5, 9 -> a moves down -> new order b, a, c -> 1, 2, 3
    // (a is already at 2, so only b and c are returned)
    const gappy = [s("a", 2), s("b", 5), s("c", 9)];
    expect(byId(moveStep(gappy, "a", "down"))).toEqual([s("b", 1), s("c", 3)]);
  });

  it("only returns steps whose position actually changes", () => {
    // positions 1, 3, 7 -> c moves up -> new order a, c, b -> 1, 2, 3
    // (a stays at 1 and b is already at 3, so only c is returned)
    const gappy = [s("a", 1), s("b", 3), s("c", 7)];
    expect(moveStep(gappy, "c", "up")).toEqual([s("c", 2)]);
  });

  it("does not modify its input", () => {
    const input = [s("a", 1), s("b", 2), s("c", 3)];
    const copy = structuredClone(input);
    moveStep(input, "b", "up");
    expect(input).toEqual(copy);
  });

  it("always leaves positions as exactly 1..n, with the step swapped with its neighbour", () => {
    const gappy = [s("a", 2), s("b", 5), s("c", 6), s("d", 20)];
    for (const step of gappy) {
      for (const direction of ["up", "down"] as const) {
        const before = orderOf(gappy);
        const index = before.indexOf(step.id);
        const target = direction === "up" ? index - 1 : index + 1;
        const after = apply(gappy, moveStep(gappy, step.id, direction));

        if (target < 0 || target >= before.length) {
          expect(orderOf(after)).toEqual(before);
          continue;
        }
        const expected = [...before];
        [expected[index], expected[target]] = [expected[target], expected[index]];
        expect(orderOf(after)).toEqual(expected);
        expect(after.map((row) => row.position).sort((x, y) => x - y)).toEqual([1, 2, 3, 4]);
      }
    }
  });
});
