import test from "node:test";
import assert from "node:assert/strict";
import { restoreQuest, resolveStation, findClue } from "./santaQuest.js";

test("old progress and souvenirs survive; replay never relocks the door", () => {
  const old = {
    step: 1,
    tracking: true,
    gifts: [1, 3],
    stamp: true,
    done: { toy: { design: "Train" }, hunt: true },
  };
  const next = restoreQuest(old);
  assert.deepEqual(next.clues, [0, 1, 2]);
  assert.deepEqual(next.done, old.done);
  assert.deepEqual(next.gifts, old.gifts);
  assert.equal(next.stamp, true);
  assert.deepEqual(restoreQuest({ step: 2 }).clues, [0, 1]);
  assert.deepEqual(restoreQuest(next), next);
});
test("all six orders unlock with three distinct clues; delivery is optional", () => {
  for (const first of [0, 1, 2])
    for (const second of [0, 1, 2]) {
      if (first === second) continue;
      let state = {};
      const visit = (id) =>
        resolveStation(id, state, (fn) => {
          state = fn(state);
        });
      for (const id of [first, second, 3 - first - second]) {
        assert.equal(visit("grotto"), "hunt");
        assert.equal(visit("clue-" + id), "clue-" + id);
        assert.equal(visit("clue-" + id), "hunt");
      }
      assert.equal(visit("grotto"), "grotto");
      assert.equal(state.done.hunt, true);
      assert.equal(state.delivered, undefined);
    }
});
test("duplicates and invalid IDs do not open the door", () => {
  const state = findClue({ clues: [0, 0, 0, 7] }, 5);
  assert.deepEqual(state.clues, [0]);
  assert.equal(resolveStation("grotto", state), "hunt");
});
