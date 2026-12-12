from __future__ import annotations

from typing import Any, Callable

from actionplane_client import ActionPlaneClient, governed_action, normalize_run_status


class InterruptSignal(Exception):
    """Lightweight stand-in when langgraph is not installed in hermetic CI."""

    def __init__(self, value: Any) -> None:
        super().__init__("Graph interrupted for human approval")
        self.value = value


def governed_write_node(
    state: dict[str, Any],
    *,
    client: ActionPlaneClient,
    interrupt_fn: Callable[[Any], Any],
) -> dict[str, Any]:
    """
    LangGraph node pattern:
    1. Submit (idempotently) via governed_action.
    2. If status == 'pending_approval', pause with LangGraph interrupt({run_id, approval_id}).
    3. On resume (Command(resume={'approved': True})), poll for terminal status.
    """
    res = governed_action(
        client,
        action_key=state["action_key"],
        summary=state["summary"],
        payload=state["payload"],
        idempotency_key=state.get("idempotency_key"),
    )

    if res.status == "pending_approval":
        resume_payload = interrupt_fn(
            {
                "type": "actionplane_approval_required",
                "run_id": res.run_id,
                "approval_id": res.approval_id,
            }
        )
        # After Command(resume=...), fetch updated status via polling or webhook payload.
        if isinstance(resume_payload, dict) and resume_payload.get("approved"):
            current = client.get_action_request(res.run_id)
            return {
                **state,
                "run_id": res.run_id,
                "status": normalize_run_status(current.get("status")).lower(),
                "applied": bool(current.get("applied", False)),
                "execution_mode": current.get("executionMode", ""),
            }
        return {**state, "run_id": res.run_id, "status": "rejected", "applied": False}

    return {
        **state,
        "run_id": res.run_id,
        "status": res.status,
        "applied": res.applied,
        "execution_mode": res.execution_mode,
    }
