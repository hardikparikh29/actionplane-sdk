import assert from "node:assert/strict";
import http from "node:http";
import { ActionFailedError, ActionRejectedError } from "../../sdks/typescript/dist/index.js";
import { createClient, createUpdateOpportunityTool } from "./tool.mjs";

let pollCount = 0;
let scenario = "poll-complete";

const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");
  if (req.method === "POST" && req.url === "/v1/action-requests") {
    pollCount = 0;
    if (scenario === "immediate-rejected") {
      res.writeHead(200);
      res.end(JSON.stringify({ runId: "run-rej", status: "Rejected", applied: false, executionMode: "not-applied", governanceReason: "Policy denied" }));
      return;
    }
    if (scenario === "immediate-failed") {
      res.writeHead(200);
      res.end(JSON.stringify({ runId: "run-fail", status: "Failed", applied: false, executionMode: "not-applied", governanceReason: "connector_not_configured" }));
      return;
    }
    res.writeHead(202);
    res.end(JSON.stringify({ runId: "run-123", approvalId: "app-456", status: 2, applied: false, executionMode: "" }));
    return;
  }

  if (req.method === "GET" && req.url?.startsWith("/v1/action-requests/run-123")) {
    pollCount += 1;
    if (scenario === "poll-complete" && pollCount >= 2) {
      res.writeHead(200);
      res.end(JSON.stringify({ runId: "run-123", approvalId: "app-456", status: 5, applied: true, executionMode: "connector-execution" }));
      return;
    }
    res.writeHead(200);
    res.end(JSON.stringify({ runId: "run-123", approvalId: "app-456", status: 2, applied: false, executionMode: "" }));
    return;
  }

  res.writeHead(404);
  res.end("{}");
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const client = createClient(`http://127.0.0.1:${port}`, "apk_test_secret");

try {
  // 1. Poll to completion
  scenario = "poll-complete";
  const tool = createUpdateOpportunityTool(client, { timeoutMs: 1000, pollMs: 20 });
  const completed = await tool.execute({ opportunityId: "opp-1", stageName: "Closed Won", idempotencyKey: "k-1" });
  assert.equal(completed.status, "completed");
  assert.equal(completed.runId, "run-123");
  assert.equal(completed.applied, true);
  assert.equal(completed.executionMode, "connector-execution");

  // 2. Wait timeout returns pending_approval without throwing
  scenario = "timeout";
  const timedOutTool = createUpdateOpportunityTool(client, { timeoutMs: 50, pollMs: 15 });
  const pending = await timedOutTool.execute({ opportunityId: "opp-2", stageName: "Closed Won" });
  assert.equal(pending.status, "pending_approval");
  assert.equal(pending.approvalId, "app-456");

  // 3. Rejected throws ActionRejectedError
  scenario = "immediate-rejected";
  await assert.rejects(() => tool.execute({ opportunityId: "opp-3", stageName: "Closed Won" }), ActionRejectedError);

  // 4. Failed throws ActionFailedError
  scenario = "immediate-failed";
  await assert.rejects(() => tool.execute({ opportunityId: "opp-4", stageName: "Closed Won" }), ActionFailedError);

  console.log("PASS examples/vercel-ai-sdk/test.mjs");
} finally {
  server.close();
}
