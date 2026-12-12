export class ActionPlaneApiError extends Error {
    constructor(message, status, body) {
        super(message);
        this.name = "ActionPlaneApiError";
        this.status = status;
        this.body = body;
    }
}
export class ActionPlaneClient {
    constructor(options) {
        if (!options.baseUrl || options.baseUrl.trim().length === 0) {
            throw new Error("ActionPlaneClient requires a baseUrl.");
        }
        const fetchImpl = options.fetch ?? globalThis.fetch;
        if (!fetchImpl) {
            throw new Error("ActionPlaneClient requires fetch. Use Node 18+ or pass a fetch implementation.");
        }
        this.baseUrl = options.baseUrl.replace(/\/+$/, "");
        this.apiKey = options.apiKey;
        this.defaultHeaders = options.defaultHeaders ?? {};
        this.fetchImpl = fetchImpl;
    }
    submitActionRequest(request, options = {}) {
        const headers = options.idempotencyKey
            ? { ...options.headers, "Idempotency-Key": options.idempotencyKey }
            : options.headers;
        return this.request("/v1/action-requests", {
            method: "POST",
            body: request,
            headers,
            signal: options.signal
        });
    }
    listActionContracts(options = {}) {
        return this.request(this.discoveryPath("/v1/action-contracts", options), {
            method: "GET",
            headers: options.headers,
            signal: options.signal
        });
    }
    getActionContract(contractKey, options = {}) {
        return this.request(`/v1/action-contracts/${encodeURIComponent(requireNonBlank(contractKey, "contractKey"))}`, {
            method: "GET",
            headers: options.headers,
            signal: options.signal
        });
    }
    registerActionContract(request, options = {}) {
        return this.request("/v1/action-contracts", {
            method: "POST",
            body: request,
            headers: options.headers,
            signal: options.signal
        });
    }
    upsertActionContract(contractKey, request, options = {}) {
        return this.request(`/v1/action-contracts/${encodeURIComponent(requireNonBlank(contractKey, "contractKey"))}`, {
            method: "PUT",
            body: request,
            headers: options.headers,
            signal: options.signal
        });
    }
    importMcpTools(request, options = {}) {
        return this.request("/v1/action-contracts/mcp/import", {
            method: "POST",
            body: request,
            headers: options.headers,
            signal: options.signal
        });
    }
    importOpenApiTools(request, options = {}) {
        return this.request("/v1/action-contracts/openapi/import", {
            method: "POST",
            body: request,
            headers: options.headers,
            signal: options.signal
        });
    }
    deleteActionContract(contractKey, options = {}) {
        return this.request(`/v1/action-contracts/${encodeURIComponent(requireNonBlank(contractKey, "contractKey"))}`, {
            method: "DELETE",
            headers: options.headers,
            signal: options.signal
        });
    }
    listPolicyConditions(actionKey, options = {}) {
        return this.request(`/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/conditions`, {
            method: "GET",
            headers: options.headers,
            signal: options.signal
        });
    }
    replacePolicyConditions(actionKey, request, options = {}) {
        return this.request(`/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/conditions`, {
            method: "PUT",
            body: request,
            headers: options.headers,
            signal: options.signal
        });
    }
    listPolicyVersions(actionKey, options = {}) {
        const limitQuery = options.limit === undefined ? "" : `?limit=${encodeURIComponent(String(options.limit))}`;
        return this.request(`/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/versions${limitQuery}`, {
            method: "GET",
            headers: options.headers,
            signal: options.signal
        });
    }
    rollbackPolicyVersion(actionKey, version, options = {}) {
        if (!Number.isInteger(version) || version < 1) {
            throw new Error("version must be a positive integer");
        }
        return this.request(`/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/versions/${encodeURIComponent(String(version))}/rollback`, {
            method: "POST",
            headers: options.headers,
            signal: options.signal
        });
    }
    simulatePolicyConditions(actionKey, request, options = {}) {
        return this.request(`/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/conditions/simulate`, {
            method: "POST",
            body: request,
            headers: options.headers,
            signal: options.signal
        });
    }
    listApprovalMatrix(actionKey, options = {}) {
        return this.request(`/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/approval-matrix`, {
            method: "GET",
            headers: options.headers,
            signal: options.signal
        });
    }
    replaceApprovalMatrix(actionKey, request, options = {}) {
        return this.request(`/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/approval-matrix`, {
            method: "PUT",
            body: request,
            headers: options.headers,
            signal: options.signal
        });
    }
    simulateApprovalMatrix(actionKey, request, options = {}) {
        return this.request(`/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/approval-matrix/simulate`, {
            method: "POST",
            body: request,
            headers: options.headers,
            signal: options.signal
        });
    }
    listTools(options = {}) {
        return this.request(this.discoveryPath("/v1/tools", options), {
            method: "GET",
            headers: options.headers,
            signal: options.signal
        });
    }
    getTool(toolKey, options = {}) {
        return this.request(`/v1/tools/${encodeURIComponent(requireNonBlank(toolKey, "toolKey"))}`, {
            method: "GET",
            headers: options.headers,
            signal: options.signal
        });
    }
    listWebhookDeliveries(options = {}) {
        return this.request(this.webhookDeliveriesPath(options), {
            method: "GET",
            headers: options.headers,
            signal: options.signal
        });
    }
    getWebhookDelivery(deliveryId, options = {}) {
        return this.request(this.webhookDeliveryPath(deliveryId, options.tenantId), {
            method: "GET",
            headers: options.headers,
            signal: options.signal
        });
    }
    replayWebhookDelivery(deliveryId, options = {}) {
        return this.request(this.webhookDeliveryReplayPath(deliveryId, options.tenantId), {
            method: "POST",
            headers: options.headers,
            signal: options.signal
        });
    }
    getActionRequest(runId, options = {}) {
        return this.request(this.runPath(runId, options.tenantId), {
            method: "GET",
            headers: options.headers,
            signal: options.signal
        });
    }
    listActionRequestEvents(runId, options = {}) {
        return this.request(this.runEventsPath(runId, options.tenantId), {
            method: "GET",
            headers: options.headers,
            signal: options.signal
        });
    }
    approveActionRequest(runId, request = {}, options = {}) {
        return this.reviewActionRequest(runId, "approve", request, options);
    }
    rejectActionRequest(runId, request = {}, options = {}) {
        return this.reviewActionRequest(runId, "reject", request, options);
    }
    reviewActionRequest(runId, action, request, options) {
        const resolvedHash = request.expectedPayloadSha256 ?? request.payloadSha256;
        const body = resolvedHash
            ? { ...request, expectedPayloadSha256: resolvedHash, payloadSha256: resolvedHash }
            : request;
        return this.request(`${this.runPath(runId)}/${action}`, {
            method: "POST",
            body,
            headers: options.headers,
            signal: options.signal
        });
    }
    async request(path, options) {
        const headers = {
            Accept: "application/json",
            ...this.defaultHeaders,
            ...options.headers
        };
        if (this.apiKey && !headers["X-ActionPlane-Agent-Key"] && !headers.Authorization) {
            headers["X-ActionPlane-Agent-Key"] = this.apiKey;
        }
        let body;
        if (options.body !== undefined) {
            headers["Content-Type"] = headers["Content-Type"] ?? "application/json";
            body = JSON.stringify(options.body);
        }
        const response = await this.fetchImpl(this.toUrl(path), {
            method: options.method,
            headers,
            body,
            signal: options.signal
        });
        if (!response.ok) {
            const errorBody = await readResponseBody(response);
            throw new ActionPlaneApiError(`ActionPlane API request failed with HTTP ${response.status}.`, response.status, errorBody);
        }
        if (response.status === 204) {
            return undefined;
        }
        return await response.json();
    }
    runPath(runId, tenantId) {
        const path = `/v1/action-requests/${encodeURIComponent(requireNonBlank(runId, "runId"))}`;
        return tenantId && tenantId.trim().length > 0
            ? `${path}?tenantId=${encodeURIComponent(tenantId.trim())}`
            : path;
    }
    runEventsPath(runId, tenantId) {
        const path = `/v1/action-requests/${encodeURIComponent(requireNonBlank(runId, "runId"))}/events`;
        return tenantId && tenantId.trim().length > 0
            ? `${path}?tenantId=${encodeURIComponent(tenantId.trim())}`
            : path;
    }
    webhookDeliveriesPath(options) {
        const query = new URLSearchParams();
        if (options.tenantId && options.tenantId.trim().length > 0) {
            query.set("tenantId", options.tenantId.trim());
        }
        if (options.status && options.status.trim().length > 0) {
            query.set("status", options.status.trim());
        }
        if (options.take !== undefined) {
            query.set("take", String(options.take));
        }
        const queryString = query.toString();
        return queryString.length === 0 ? "/v1/webhook-deliveries" : `/v1/webhook-deliveries?${queryString}`;
    }
    webhookDeliveryPath(deliveryId, tenantId) {
        const path = `/v1/webhook-deliveries/${encodeURIComponent(requireNonBlank(deliveryId, "deliveryId"))}`;
        return tenantId && tenantId.trim().length > 0
            ? `${path}?tenantId=${encodeURIComponent(tenantId.trim())}`
            : path;
    }
    webhookDeliveryReplayPath(deliveryId, tenantId) {
        const path = `/v1/webhook-deliveries/${encodeURIComponent(requireNonBlank(deliveryId, "deliveryId"))}/replay`;
        return tenantId && tenantId.trim().length > 0
            ? `${path}?tenantId=${encodeURIComponent(tenantId.trim())}`
            : path;
    }
    discoveryPath(basePath, options) {
        const query = new URLSearchParams();
        if (options.connectorKey && options.connectorKey.trim().length > 0) {
            query.set("connectorKey", options.connectorKey.trim());
        }
        if (options.sourceType && options.sourceType.trim().length > 0) {
            query.set("sourceType", options.sourceType.trim());
        }
        const queryString = query.toString();
        return queryString.length === 0 ? basePath : `${basePath}?${queryString}`;
    }
    toUrl(path) {
        return `${this.baseUrl}${path}`;
    }
}
function requireNonBlank(value, name) {
    if (!value || value.trim().length === 0) {
        throw new Error(`${name} is required.`);
    }
    return value.trim();
}
async function readResponseBody(response) {
    const text = await response.text();
    if (!text) {
        return null;
    }
    try {
        return JSON.parse(text);
    }
    catch {
        return text;
    }
}
export class ActionRejectedError extends Error {
    constructor(message, details) {
        super(message);
        this.name = "ActionRejectedError";
        this.runId = details.runId;
        this.approvalId = details.approvalId;
        this.status = details.status;
        this.executionMode = details.executionMode;
    }
}
export class ActionFailedError extends Error {
    constructor(message, details) {
        super(message);
        this.name = "ActionFailedError";
        this.runId = details.runId;
        this.approvalId = details.approvalId;
        this.status = details.status;
        this.executionMode = details.executionMode;
    }
}
// The REST API serializes run status as the enum's number (2 = PendingApproval, 5 = Completed),
// while the OpenAPI document and the ActionRunStatus type describe names. Accept both.
const RunStatusNames = {
    1: "Draft",
    2: "PendingApproval",
    3: "Queued",
    4: "Running",
    5: "Completed",
    6: "Failed",
    7: "Rejected"
};
/** Returns the run status name ("PendingApproval", "Completed", ...) for a numeric or named status. */
export function normalizeRunStatus(value) {
    if (typeof value === "number") {
        return RunStatusNames[value] ?? String(value);
    }
    const text = String(value ?? "").trim();
    return /^\d+$/.test(text) ? RunStatusNames[Number(text)] ?? text : text;
}
function toResultStatus(status) {
    return status === "PendingApproval" ? "pending_approval" : status.toLowerCase();
}
export async function governedAction(client, options) {
    const payloadJson = typeof options.payload === "string" ? options.payload : JSON.stringify(options.payload ?? {});
    const submitted = await client.submitActionRequest({
        actionKey: options.actionKey,
        summary: options.summary,
        payloadJson,
        tenantId: options.tenantId,
        dryRun: options.dryRun
    }, options.idempotencyKey ? { idempotencyKey: options.idempotencyKey } : undefined);
    let runId = submitted.runId;
    let status = normalizeRunStatus(submitted.status);
    let applied = Boolean(submitted.applied);
    let executionMode = submitted.executionMode ?? "";
    let approvalId = submitted.approvalId ?? undefined;
    let failureReason = submitted.governanceReason ?? undefined;
    const checkTerminal = () => {
        const normalized = status;
        if (normalized === "Completed") {
            return { status: "completed", runId, applied, executionMode, approvalId };
        }
        if (normalized === "Rejected") {
            throw new ActionRejectedError(failureReason || `Action run '${runId}' was rejected.`, {
                runId,
                approvalId,
                status: normalized,
                executionMode
            });
        }
        if (normalized === "Failed" || normalized === "Blocked" || normalized === "Cancelled") {
            throw new ActionFailedError(failureReason || `Action run '${runId}' failed with status '${normalized}'.`, {
                runId,
                approvalId,
                status: normalized,
                executionMode
            });
        }
        return null;
    };
    const immediate = checkTerminal();
    if (immediate) {
        return immediate;
    }
    if (!options.wait) {
        return {
            status: toResultStatus(status),
            runId,
            applied,
            executionMode,
            approvalId
        };
    }
    const deadline = Date.now() + Math.max(0, options.wait.timeoutMs);
    const pollMs = Math.max(10, options.wait.pollMs ?? 500);
    while (Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, Math.min(pollMs, Math.max(1, deadline - Date.now()))));
        const current = await client.getActionRequest(runId, options.tenantId ? { tenantId: options.tenantId } : undefined);
        status = normalizeRunStatus(current.status);
        applied = Boolean(current.applied);
        executionMode = current.executionMode ?? executionMode;
        approvalId = current.approvalId ?? approvalId;
        failureReason = current.governanceReason ?? failureReason;
        const terminal = checkTerminal();
        if (terminal) {
            return terminal;
        }
    }
    // Timed out: report where the run actually is (pending approval, or approved and queued/running).
    return {
        status: toResultStatus(status),
        runId,
        applied,
        executionMode,
        approvalId
    };
}
