import test from "node:test";
import assert from "node:assert/strict";
import { createCaptureSession, recordCapture, getCaptureProgress, CAPTURE_STEPS } from "../src/capture/capture-session.js";

test("capture session starts with every requested view orange", () => {
  const progress = getCaptureProgress(createCaptureSession());
  assert.equal(progress.completed, 0);
  assert.equal(progress.ready, false);
  assert.ok(progress.steps.every(step => step.color === "orange"));
});

test("each confirmed local view turns its requested feature group green", () => {
  let session = createCaptureSession();
  for (const step of CAPTURE_STEPS) {
    session = recordCapture(session, step.id, "data:image/jpeg;base64,AA==", true);
    const progress = getCaptureProgress(session);
    assert.equal(progress.steps.find(item => item.id === step.id).color, "green");
  }
  const progress = getCaptureProgress(session);
  assert.equal(progress.completed, 5);
  assert.equal(progress.ready, true);
});

test("rejects unconfirmed, remote, and unknown captures", () => {
  const session = createCaptureSession();
  assert.throws(() => recordCapture(session, "front", "data:image/jpeg;base64,AA=="), /confirm/);
  assert.throws(() => recordCapture(session, "front", "https://example.com/photo.jpg", true), /data URL/);
  assert.throws(() => recordCapture(session, "side", "data:image/jpeg;base64,AA==", true), /Unknown/);
});
