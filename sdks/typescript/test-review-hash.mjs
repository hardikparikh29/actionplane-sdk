import assert from "node:assert/strict";
import { ActionPlaneClient } from "./dist/index.js";

const captured = [];
const fakeFetch = async (url, init) => {
  captured.push({ url: String(url), method: init?.method, body: JSON.parse(String(init?.body ?? "{}")) });
  return new Response(JSON.stringify({
    runId: "run-1",
    approvalId: "appr-1",
    payloadSha256: "abc123",
    approvalStatus: "Approved",
    runStatus: "Queued",
    reviewedByUserId: "u1",
    reviewedByDisplayName: "Reviewer"
  }), { status: 200, headers: { "Content-Type": "application/json" } });
};

const client = new ActionPlaneClient({ baseUrl: "https://api.example.test", apiKey: "test-key", fetch: fakeFetch });

const approved = await client.approveActionRequest("run-1", { note: "LGTM", payloadSha256: "abc123" });
assert.equal(approved.payloadSha256, "abc123");
assert.equal(captured[0].body.expectedPayloadSha256, "abc123");
assert.equal(captured[0].body.payloadSha256, "abc123");

await client.rejectActionRequest("run-1", { note: "No", payloadSha256: "def456" });
assert.equal(captured[1].body.expectedPayloadSha256, "def456");
assert.equal(captured[1].body.payloadSha256, "def456");

console.log("PASS sdks/typescript/test-review-hash.mjs");
