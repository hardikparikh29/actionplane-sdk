# @actionplane/client

TypeScript client for [ActionPlane](https://www.actionplane.ai). It sends the changes your AI agent wants to make through ActionPlane, which previews them, applies your policies, asks a person to approve the risky ones, and records what happened.

No runtime dependencies. Node 18 or later.

## Install

```bash
npm install @actionplane/client
```

## Quickstart

Create an agent key at [actionplane.ai/app/agent-keys](https://www.actionplane.ai/app/agent-keys) (it starts with `apk_`) and put it in the `ACTIONPLANE_AGENT_KEY` environment variable.

```ts
import { ActionPlaneClient, governedAction } from "@actionplane/client";

const client = new ActionPlaneClient({
  baseUrl: "https://www.actionplane.ai",
  apiKey: process.env.ACTIONPLANE_AGENT_KEY,
});

const result = await governedAction(client, {
  actionKey: "salesforce.update-opportunity",
  summary: "Move opportunity opp-1001 to Closed Won",
  payload: {
    opportunityId: "opp-1001",
    changes: { StageName: "Closed Won" },
  },
  idempotencyKey: "opp-1001-closed-won",
});

if (result.status === "pending_approval") {
  console.log(`Run ${result.runId} is waiting for someone to approve it.`);
} else {
  console.log(`Run ${result.runId} is ${result.status}. Applied: ${result.applied}.`);
}
```

`applied` is `true` only when the change reached the connected system. Dry runs and simulations leave it `false`.

Reuse the same `idempotencyKey` when you retry a change, so it is never submitted twice.

## Wait for the decision

Pass `wait` to keep checking until the run finishes or the time is up:

```ts
import { ActionFailedError, ActionRejectedError } from "@actionplane/client";

try {
  await governedAction(client, {
    actionKey: "salesforce.update-opportunity",
    summary: "Move opportunity opp-1001 to Closed Won",
    payload: { opportunityId: "opp-1001", changes: { StageName: "Closed Won" } },
    wait: { timeoutMs: 60_000, pollMs: 2_000 },
  });
} catch (error) {
  if (error instanceof ActionRejectedError) {
    // Someone rejected it.
  } else if (error instanceof ActionFailedError) {
    // It was approved, but could not be completed.
  } else {
    throw error;
  }
}
```

If the time runs out first, you get the run's current status back, such as `pending_approval`.

## Authentication

The client sends your key in the `X-ActionPlane-Agent-Key` header. Agent keys can submit changes, but they can never approve them: that always takes a person.

If a call is refused, the client throws `ActionPlaneApiError` with the HTTP `status` and response `body`.

## Documentation

- [Guides](https://www.actionplane.ai/guides)
- [API reference (OpenAPI)](https://www.actionplane.ai/openapi/v1.json)
