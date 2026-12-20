import test from "node:test";
import assert from "node:assert/strict";
import { analyzeCapture } from "../src/image/quality-analysis.js";

test("rejects malformed image data", () => {
  assert.throws(() => analyzeCapture(null), /ImageData/);
});
test("returns deterministic bounded score for valid pixels", () => {
  const data = new Uint8ClampedArray(16 * 16 * 4);
  for (let i = 0; i < data.length; i += 4) { data[i]=120; data[i+1]=125; data[i+2]=130; data[i+3]=255; }
  const result = analyzeCapture({ data, width:16, height:16 });
  assert.ok(result.score >= 0 && result.score <= 100);
  assert.equal(typeof result.passed, "boolean");
  assert.ok(result.feedback.length > 0);
});
