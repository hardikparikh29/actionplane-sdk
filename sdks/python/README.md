# actionplane-client

Python client for [ActionPlane](https://www.actionplane.ai). It sends the changes your AI agent wants to make through ActionPlane, which previews them, applies your policies, asks a person to approve the risky ones, and records what happened.

Standard library only. Python 3.10 or later.

## Install

```bash
pip install actionplane-client
```

## Quickstart

Create an agent key at [actionplane.ai/app/agent-keys](https://www.actionplane.ai/app/agent-keys) (it starts with `apk_`) and put it in the `ACTIONPLANE_AGENT_KEY` environment variable.

```python
import os

from actionplane_client import ActionPlaneClient, governed_action

client = ActionPlaneClient(
    "https://www.actionplane.ai",
    api_key=os.environ["ACTIONPLANE_AGENT_KEY"],
)

result = governed_action(
    client,
    action_key="salesforce.update-opportunity",
    summary="Move opportunity opp-1001 to Closed Won",
    payload={"opportunityId": "opp-1001", "changes": {"StageName": "Closed Won"}},
    idempotency_key="opp-1001-closed-won",
)

if result.status == "pending_approval":
    print(f"Run {result.run_id} is waiting for someone to approve it.")
else:
    print(f"Run {result.run_id} is {result.status}. Applied: {result.applied}.")
```

`applied` is `True` only when the change reached the connected system. Dry runs and simulations leave it `False`.

Reuse the same `idempotency_key` when you retry a change, so it is never submitted twice.

## Wait for the decision

Pass `wait` to keep checking until the run finishes or the time is up:

```python
from actionplane_client import ActionFailedError, ActionRejectedError

try:
    governed_action(
        client,
        action_key="salesforce.update-opportunity",
        summary="Move opportunity opp-1001 to Closed Won",
        payload={"opportunityId": "opp-1001", "changes": {"StageName": "Closed Won"}},
        wait={"timeout_ms": 60_000, "poll_ms": 2_000},
    )
except ActionRejectedError:
    ...  # Someone rejected it.
except ActionFailedError:
    ...  # It was approved, but could not be completed.
```

If the time runs out first, you get the run's current status back, such as `pending_approval`.

## Authentication

The client sends your key in the `X-ActionPlane-Agent-Key` header. Agent keys can submit changes, but they can never approve them: that always takes a person.

If a call is refused, the client raises `ActionPlaneApiError` with the HTTP `status_code` and `response_body`.

## Documentation

- [Guides](https://www.actionplane.ai/guides)
- [API reference (OpenAPI)](https://www.actionplane.ai/openapi/v1.json)
