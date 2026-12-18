import test from "node:test";
import assert from "node:assert/strict";
import { getReadingStatus, updateReadingStatus, removeReadingStatus } from "./readingStatus.js";

test("books start as to-read and can change through all three statuses", () => {
  let statuses = {};
  assert.equal(getReadingStatus(statuses, 1), "to-read");
  for (const value of ["reading", "finished", "to-read"]) {
    statuses = updateReadingStatus(statuses, 1, value);
    assert.equal(getReadingStatus(statuses, 1), value);
  }
});

test("status changes are per book and do not mutate the previous state", () => {
  const original = { 1: "reading" };
  const updated = updateReadingStatus(original, 2, "finished");
  assert.deepEqual(original, { 1: "reading" });
  assert.equal(getReadingStatus(updated, 1), "reading");
  assert.equal(getReadingStatus(updated, 2), "finished");
});

test("invalid statuses are ignored and deleted books lose their status", () => {
  const original = { 1: "reading", 2: "finished" };
  assert.equal(updateReadingStatus(original, 1, "invalid"), original);
  assert.equal(getReadingStatus({ 1: "invalid" }, 1), "to-read");
  assert.deepEqual(removeReadingStatus(original, 1), { 2: "finished" });
  assert.equal(original[1], "reading");
});
