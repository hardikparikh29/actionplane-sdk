from __future__ import annotations

from typing import Any, Callable

from actionplane_client import ActionPlaneClient, GovernedActionResult, governed_action

try:
    from agents import function_tool  # type: ignore
except ImportError:
    def function_tool(fn: Callable[..., Any]) -> Callable[..., Any]:
        return fn


def build_close_ticket_tool(client: ActionPlaneClient, *, timeout_ms: int = 1000, poll_ms: int = 20):
    @function_tool
    def close_support_ticket(ticket_id: str, resolution_summary: str) -> GovernedActionResult:
        """Close a support ticket through ActionPlane governance and human approval."""
        return governed_action(
            client,
            action_key="support.close-ticket",
            summary=f"Close ticket {ticket_id}",
            payload={"ticketId": ticket_id, "resolutionSummary": resolution_summary},
            idempotency_key=f"close-{ticket_id}",
            wait={"timeout_ms": timeout_ms, "poll_ms": poll_ms},
        )

    return close_support_ticket
