import test from "node:test";
import assert from "node:assert/strict";
import { resolveApiBaseUrl } from "../src/api/apiBaseUrl.js";

test("uses the configured backend URL in production and strips trailing slashes", () => {
  assert.equal(
    resolveApiBaseUrl({ configuredUrl: "https://api.example.test/api///", isDevelopment: false }),
    "https://api.example.test/api",
  );
});

test("uses localhost only for local development", () => {
  assert.equal(
    resolveApiBaseUrl({ configuredUrl: "", isDevelopment: true }),
    "http://localhost:4000/api",
  );
});

test("does not silently route production API calls to the visitor's localhost", () => {
  assert.equal(resolveApiBaseUrl({ configuredUrl: undefined, isDevelopment: false }), "");
});
