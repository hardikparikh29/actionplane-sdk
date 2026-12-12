from __future__ import annotations

import json
import time
from dataclasses import dataclass
from typing import Any, Callable, Literal, Mapping, MutableMapping, TypeAlias
from urllib.error import HTTPError
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

CloudProvider: TypeAlias = Literal["Azure", "AWS"]
ActionRunStatus: TypeAlias = Literal[
    "Draft",
    "PendingApproval",
    "Queued",
    "Running",
    "Completed",
    "Failed",
    "Rejected",
]
ExecutionMode: TypeAlias = Literal[
    "connector-execution",
    "dry-run",
    "simulation-fallback",
    "not-applied",
    "",
]
ActionPolicyConditionEffect: TypeAlias = Literal["Block", "RequireApproval", "ScorePenalty", "Warning"]
ActionPolicyConditionSubject: TypeAlias = Literal[
    "ActorUserId",
    "AgentUserId",
    "TenantId",
    "ActionKey",
    "ToolKey",
    "ConnectorKey",
    "PreferredCloud",
    "PayloadField",
    "Amount",
    "DataSensitivity",
    "ResourceIdentity",
    "BeforeValue",
    "AfterValue",
    "ChangedField",
]
ActionPolicyConditionOperator: TypeAlias = Literal[
    "Equals",
    "NotEquals",
    "Contains",
    "StartsWith",
    "In",
    "GreaterThan",
    "GreaterThanOrEqual",
    "LessThan",
    "LessThanOrEqual",
    "Exists",
    "Missing",
]
GovernanceDecisionOutcome: TypeAlias = Literal["AllowQueue", "RequireApproval", "Blocked"]
JSONDict: TypeAlias = dict[str, Any]
UrlOpen: TypeAlias = Callable[[Request, float | None], Any]


class ActionPlaneApiError(RuntimeError):
    def __init__(self, status_code: int, message: str, response_body: str = "") -> None:
        super().__init__(message)
        self.status_code = status_code
        self.response_body = response_body


class ActionPlaneClient:
    def __init__(
        self,
        base_url: str,
        api_key: str | None = None,
        default_headers: Mapping[str, str] | None = None,
        timeout: float | None = 30.0,
        opener: UrlOpen | None = None,
    ) -> None:
        self.base_url = base_url.rstrip("/")
        self.api_key = api_key
        self.default_headers = dict(default_headers or {})
        self.timeout = timeout
        self._opener = opener or (lambda req, timeout: urlopen(req, timeout=timeout))

    def submit_action_request(
        self,
        request: Mapping[str, Any],
        *,
        idempotency_key: str | None = None,
        headers: Mapping[str, str] | None = None,
    ) -> JSONDict:
        return self._request(
            "POST",
            "/v1/action-requests",
            body=request,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_action_request(self, run_id: str, *, tenant_id: str | None = None) -> JSONDict:
        return self._request("GET", f"/v1/action-requests/{_path(run_id)}", query=_tenant_query(tenant_id))

    def list_action_request_events(self, run_id: str, *, tenant_id: str | None = None) -> list[JSONDict]:
        return self._request("GET", f"/v1/action-requests/{_path(run_id)}/events", query=_tenant_query(tenant_id))

    def approve_action_request(
        self,
        run_id: str,
        request: Mapping[str, Any] | None = None,
        *,
        payload_sha256: str | None = None,
    ) -> JSONDict:
        body = _with_review_hash(request, payload_sha256)
        return self._request("POST", f"/v1/action-requests/{_path(run_id)}/approve", body=body)

    def reject_action_request(
        self,
        run_id: str,
        request: Mapping[str, Any] | None = None,
        *,
        payload_sha256: str | None = None,
    ) -> JSONDict:
        body = _with_review_hash(request, payload_sha256)
        return self._request("POST", f"/v1/action-requests/{_path(run_id)}/reject", body=body)

    def list_action_contracts(
        self,
        *,
        connector_key: str | None = None,
        source_type: str | None = None,
    ) -> list[JSONDict]:
        return self._request(
            "GET",
            "/v1/action-contracts",
            query=_query({"connectorKey": connector_key, "sourceType": source_type}),
        )

    def get_action_contract(self, contract_key: str) -> JSONDict:
        return self._request("GET", f"/v1/action-contracts/{_path(contract_key)}")

    def register_action_contract(self, request: Mapping[str, Any]) -> JSONDict:
        return self._request("POST", "/v1/action-contracts", body=request)

    def upsert_action_contract(self, contract_key: str, request: Mapping[str, Any]) -> JSONDict:
        return self._request("PUT", f"/v1/action-contracts/{_path(contract_key)}", body=request)

    def delete_action_contract(self, contract_key: str) -> None:
        self._request("DELETE", f"/v1/action-contracts/{_path(contract_key)}")

    def import_mcp_tools(self, request: Mapping[str, Any]) -> JSONDict:
        return self._request("POST", "/v1/action-contracts/mcp/import", body=request)

    def import_openapi_tools(self, request: Mapping[str, Any]) -> JSONDict:
        return self._request("POST", "/v1/action-contracts/openapi/import", body=request)

    def list_tools(
        self,
        *,
        connector_key: str | None = None,
        source_type: str | None = None,
    ) -> list[JSONDict]:
        return self._request(
            "GET",
            "/v1/tools",
            query=_query({"connectorKey": connector_key, "sourceType": source_type}),
        )

    def get_tool(self, tool_key: str) -> JSONDict:
        return self._request("GET", f"/v1/tools/{_path(tool_key)}")

    def list_policy_conditions(self, action_key: str) -> JSONDict:
        return self._request("GET", f"/v1/governance/policies/{_path(action_key)}/conditions")

    def replace_policy_conditions(self, action_key: str, request: Mapping[str, Any]) -> JSONDict:
        return self._request("PUT", f"/v1/governance/policies/{_path(action_key)}/conditions", body=request)

    def list_approval_matrix(self, action_key: str) -> JSONDict:
        return self._request("GET", f"/v1/governance/policies/{_path(action_key)}/approval-matrix")

    def replace_approval_matrix(self, action_key: str, request: Mapping[str, Any]) -> JSONDict:
        return self._request("PUT", f"/v1/governance/policies/{_path(action_key)}/approval-matrix", body=request)

    def list_policy_versions(self, action_key: str, *, limit: int | None = None) -> JSONDict:
        return self._request(
            "GET",
            f"/v1/governance/policies/{_path(action_key)}/versions",
            query=_query({"limit": limit}),
        )

    def rollback_policy_version(self, action_key: str, version: int) -> JSONDict:
        if version < 1:
            raise ValueError("version must be positive")
        return self._request("POST", f"/v1/governance/policies/{_path(action_key)}/versions/{version}/rollback")

    def simulate_policy_conditions(self, action_key: str, request: Mapping[str, Any]) -> JSONDict:
        return self._request(
            "POST",
            f"/v1/governance/policies/{_path(action_key)}/conditions/simulate",
            body=request,
        )

    def simulate_approval_matrix(self, action_key: str, request: Mapping[str, Any]) -> JSONDict:
        return self._request(
            "POST",
            f"/v1/governance/policies/{_path(action_key)}/approval-matrix/simulate",
            body=request,
        )

    def list_webhook_deliveries(
        self,
        *,
        tenant_id: str | None = None,
        status: str | None = None,
        take: int | None = None,
    ) -> list[JSONDict]:
        return self._request(
            "GET",
            "/v1/webhook-deliveries",
            query=_query({"tenantId": tenant_id, "status": status, "take": take}),
        )

    def get_webhook_delivery(self, delivery_id: str, *, tenant_id: str | None = None) -> JSONDict:
        return self._request("GET", f"/v1/webhook-deliveries/{_path(delivery_id)}", query=_tenant_query(tenant_id))

    def replay_webhook_delivery(self, delivery_id: str, *, tenant_id: str | None = None) -> JSONDict:
        return self._request("POST", f"/v1/webhook-deliveries/{_path(delivery_id)}/replay", query=_tenant_query(tenant_id))

    def _request(
        self,
        method: str,
        path: str,
        *,
        query: str = "",
        body: Mapping[str, Any] | None = None,
        headers: Mapping[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        url = f"{self.base_url}{path}{query}"
        request_headers: MutableMapping[str, str] = {
            "Accept": "application/json",
            **self.default_headers,
            **dict(headers or {}),
        }
        data: bytes | None = None
        if body is not None:
            data = json.dumps(body, separators=(",", ":")).encode("utf-8")
            request_headers["Content-Type"] = "application/json"
        if self.api_key:
            request_headers["X-ActionPlane-Agent-Key"] = self.api_key
        if idempotency_key:
            request_headers["Idempotency-Key"] = idempotency_key

        req = Request(url, data=data, headers=dict(request_headers), method=method)
        try:
            with self._opener(req, self.timeout) as response:
                raw = response.read().decode("utf-8")
                if not raw:
                    return None
                return json.loads(raw)
        except HTTPError as exc:
            raw = exc.read().decode("utf-8", errors="replace")
            raise ActionPlaneApiError(exc.code, _error_message(raw) or exc.reason, raw) from exc


def _path(value: str) -> str:
    if not value or not value.strip():
        raise ValueError("path value must not be blank")
    return quote(value.strip(), safe="")


def _tenant_query(tenant_id: str | None) -> str:
    return _query({"tenantId": tenant_id})


def _query(values: Mapping[str, Any | None]) -> str:
    filtered = {key: value for key, value in values.items() if value is not None and value != ""}
    return f"?{urlencode(filtered)}" if filtered else ""


def _error_message(raw: str) -> str:
    if not raw:
        return ""
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        return raw
    if isinstance(parsed, dict):
        detail = parsed.get("detail") or parsed.get("title") or parsed.get("message")
        if isinstance(detail, str):
            return detail
    return raw


class ActionRejectedError(RuntimeError):
    def __init__(
        self,
        message: str,
        *,
        run_id: str,
        status: str,
        approval_id: str | None = None,
        execution_mode: str = "",
    ) -> None:
        super().__init__(message)
        self.run_id = run_id
        self.status = status
        self.approval_id = approval_id
        self.execution_mode = execution_mode


class ActionFailedError(RuntimeError):
    def __init__(
        self,
        message: str,
        *,
        run_id: str,
        status: str,
        approval_id: str | None = None,
        execution_mode: str = "",
    ) -> None:
        super().__init__(message)
        self.run_id = run_id
        self.status = status
        self.approval_id = approval_id
        self.execution_mode = execution_mode


@dataclass(frozen=True)
class GovernedActionResult:
    status: str
    run_id: str
    applied: bool
    execution_mode: str
    approval_id: str | None = None


# The REST API serializes run status as the enum's number (2 = PendingApproval, 5 = Completed),
# while the OpenAPI document describes names. Accept both.
_RUN_STATUS_NAMES = {
    1: "Draft",
    2: "PendingApproval",
    3: "Queued",
    4: "Running",
    5: "Completed",
    6: "Failed",
    7: "Rejected",
}


def normalize_run_status(value: Any) -> str:
    """Return the run status name ("PendingApproval", "Completed", ...) for a numeric or named status."""
    if isinstance(value, bool):
        return str(value)
    if isinstance(value, int):
        return _RUN_STATUS_NAMES.get(value, str(value))
    text = str(value if value is not None else "").strip()
    if text.isdigit():
        return _RUN_STATUS_NAMES.get(int(text), text)
    return text


def _to_result_status(status: str) -> str:
    return "pending_approval" if status == "PendingApproval" else status.lower()


def governed_action(
    client: ActionPlaneClient,
    *,
    action_key: str,
    summary: str,
    payload: Any,
    idempotency_key: str | None = None,
    tenant_id: str | None = None,
    dry_run: bool = False,
    wait: Mapping[str, float] | None = None,
) -> GovernedActionResult:
    payload_json = payload if isinstance(payload, str) else json.dumps(payload if payload is not None else {})
    request_body: dict[str, Any] = {
        "actionKey": action_key,
        "summary": summary,
        "payloadJson": payload_json,
        "dryRun": dry_run,
    }
    if tenant_id:
        request_body["tenantId"] = tenant_id

    submitted = client.submit_action_request(request_body, idempotency_key=idempotency_key)
    run_id = str(submitted.get("runId") or "")
    status = normalize_run_status(submitted.get("status"))
    applied = bool(submitted.get("applied", False))
    execution_mode = str(submitted.get("executionMode") or "")
    approval_id = submitted.get("approvalId")
    failure_reason = submitted.get("governanceReason")

    def _check_terminal() -> GovernedActionResult | None:
        if status == "Completed":
            return GovernedActionResult(
                status="completed",
                run_id=run_id,
                applied=applied,
                execution_mode=execution_mode,
                approval_id=approval_id,
            )
        if status == "Rejected":
            raise ActionRejectedError(
                str(failure_reason or f"Action run '{run_id}' was rejected."),
                run_id=run_id,
                status=status,
                approval_id=approval_id,
                execution_mode=execution_mode,
            )
        if status in ("Failed", "Blocked", "Cancelled"):
            raise ActionFailedError(
                str(failure_reason or f"Action run '{run_id}' failed with status '{status}'."),
                run_id=run_id,
                status=status,
                approval_id=approval_id,
                execution_mode=execution_mode,
            )
        return None

    immediate = _check_terminal()
    if immediate is not None:
        return immediate

    if not wait:
        return GovernedActionResult(
            status=_to_result_status(status),
            run_id=run_id,
            applied=applied,
            execution_mode=execution_mode,
            approval_id=approval_id,
        )

    timeout_ms = float(wait.get("timeout_ms", wait.get("timeoutMs", 0)))
    poll_ms = max(10.0, float(wait.get("poll_ms", wait.get("pollMs", 500))))
    deadline = time.monotonic() + max(0.0, timeout_ms / 1000.0)

    while time.monotonic() < deadline:
        remaining = max(0.001, deadline - time.monotonic())
        time.sleep(min(poll_ms / 1000.0, remaining))
        current = client.get_action_request(run_id, tenant_id=tenant_id)
        status = normalize_run_status(current.get("status")) or status
        applied = bool(current.get("applied", applied))
        execution_mode = str(current.get("executionMode") or execution_mode)
        approval_id = current.get("approvalId") or approval_id
        failure_reason = current.get("failureReason") or current.get("governanceReason") or failure_reason

        terminal = _check_terminal()
        if terminal is not None:
            return terminal

    # Timed out: report where the run actually is (pending approval, or approved and queued/running).
    return GovernedActionResult(
        status=_to_result_status(status),
        run_id=run_id,
        applied=applied,
        execution_mode=execution_mode,
        approval_id=approval_id,
    )


def _with_review_hash(request: Mapping[str, Any] | None, payload_sha256: str | None) -> dict[str, Any]:
    body: dict[str, Any] = dict(request) if request else {}
    resolved = payload_sha256 or body.get("expectedPayloadSha256") or body.get("payloadSha256")
    if isinstance(resolved, str) and resolved.strip():
        digest = resolved.strip()
        body["expectedPayloadSha256"] = digest
        body["payloadSha256"] = digest
    return body
