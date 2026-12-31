export type StepOrder = { id: string; position: number };

/**
 * Move one step up or down by one place in a job's step order.
 *
 * Returns ONLY the steps whose position changes, as { id, position }, with the
 * whole list renumbered 1..n in the new order (deleted steps leave gaps, and this
 * closes them). Returns [] when nothing would change: first step up, last step down,
 * an id that isn't in the list, or a list of 0 or 1 steps.
 *
 * The input may be in any order and must not be modified.
 * Tests: src/lib/steps.test.ts
 */
export function moveStep(steps: StepOrder[], id: string, direction: "up" | "down"): StepOrder[] {
  // TODO(Stephen): write this
  void [steps, id, direction];
  throw new Error("moveStep is not written yet");
}
