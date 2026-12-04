import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import {
  isLocalPath,
  rememberReturnPath,
  takeReturnPath,
} from "./return-path.ts";

const store = new Map<string, string>();
Object.assign(globalThis, {
  localStorage: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  },
});

beforeEach(() => store.clear());

test("only paths on this site are accepted", () => {
  assert.equal(isLocalPath("/invitations/accept?token=abc"), true);
  assert.equal(isLocalPath("//evil.example"), false);
  assert.equal(isLocalPath("https://evil.example"), false);
  assert.equal(isLocalPath(undefined), false);
});

test("a remembered path is returned once, then forgotten", () => {
  rememberReturnPath("/invitations/accept?token=abc");
  assert.equal(takeReturnPath(), "/invitations/accept?token=abc");
  assert.equal(takeReturnPath(), null);
});

test("a path older than two hours is dropped", () => {
  store.set(
    "renttrace.return-path",
    JSON.stringify({ path: "/tenant", at: Date.now() - 3 * 60 * 60 * 1000 }),
  );
  assert.equal(takeReturnPath(), null);
});

test("a stored path that leaves the site is dropped", () => {
  store.set(
    "renttrace.return-path",
    JSON.stringify({ path: "//evil.example", at: Date.now() }),
  );
  assert.equal(takeReturnPath(), null);
});
