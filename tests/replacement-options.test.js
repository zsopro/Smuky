import test from "node:test";
import assert from "node:assert/strict";
import { chooseReplacementCandidates } from "../src/character/replacement-options.js";

const roster = Array.from({ length: 50 }, (_, i) => ({ id: "smuki-" + (i + 1), name: "Smuki " + (i + 1) }));

test("offers exactly three distinct candidates from the 50-character roster", () => {
  const result = chooseReplacementCandidates(roster, () => .42, 3);
  assert.equal(result.length, 3);
  assert.equal(new Set(result.map(x => x.id)).size, 3);
  for (const candidate of result) assert.ok(roster.some(item => item.id === candidate.id));
});

test("supports deterministic random selection in tests", () => {
  const first = chooseReplacementCandidates(roster, () => 0);
  const second = chooseReplacementCandidates(roster, () => 0);
  assert.deepEqual(first, second);
});

test("rejects duplicate roster ids and too-small rosters", () => {
  assert.throws(() => chooseReplacementCandidates([{ id: "same" }, { id: "same" }]), /unique/);
  assert.throws(() => chooseReplacementCandidates([{ id: "one" }]), /fewer entries/);
});

test("rejects invalid random values", () => {
  assert.throws(() => chooseReplacementCandidates(roster, () => 1), /\[0, 1\)/);
});
