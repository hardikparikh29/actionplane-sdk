import assert from "node:assert/strict";
import http from "node:http";
import { ActionPlaneClient } from "../../sdks/typescript/dist/index.js";
import { createActionPlanePreToolUseHook } from "./pre_tool_use_hook.mjs";

let receivedBody = null;
const server = http.createServer((req, res) => {
  let raw = "";
  req.on("data", (chunk) => (raw += chunk));
  req.on("end", () => {
    receivedBody = JSON.parse(raw);
    res.writeHead(202, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ runId: "run-claude-1", approvalId: "app-claude-1", status: "PendingApproval", applied: false, executionMode: "" }));
  });
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const client = new ActionPlaneClient({ baseUrl: `http://127.0.0.1:${port}`, apiKey: "apk_test_claude" });
const hook = createActionPlanePreToolUseHook(client);

try {
  // 1. Read-only tool passes through untouched
  const readResult = await hook({ tool_name: "Read", tool_input: { file_path: "README.md" } });
  assert.deepEqual(readResult, {});

  // 2. Write tool is routed to ActionPlane and denied directly
  const writeResult = await hook({
    tool_name: "salesforce_update_opportunity",
    tool_input: { opportunityId: "opp-claude-1", changes: { StageName: "Closed Won" } }
  });

  assert.equal(writeResult.hookSpecificOutput.hookEventName, "PreToolUse");
  assert.equal(writeResult.hookSpecificOutput.permissionDecision, "deny");
  assert.match(writeResult.hookSpecificOutput.permissionDecisionReason, /run-claude-1/);
  assert.equal(receivedBody.actionKey, "salesforce.update-opportunity");

  console.log("PASS examples/claude-agent-sdk/test.mjs");
} finally {
  server.close();
}
