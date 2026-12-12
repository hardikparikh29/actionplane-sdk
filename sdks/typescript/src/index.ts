export type CloudProvider = "Azure" | "AWS";

export type ActionRunStatus =
  | "Draft"
  | "PendingApproval"
  | "Queued"
  | "Running"
  | "Completed"
  | "Failed"
  | "Rejected";

export type ExecutionMode =
  | "connector-execution"
  | "dry-run"
  | "simulation-fallback"
  | "not-applied"
  | "";

export type ActionApprovalStatus =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Canceled";

export type ActionRiskLevel = "Low" | "Medium" | "High" | "Critical";

export type ActionRollbackSupportLevel = "None" | "Manual" | "Assisted" | "Automated";

export type ActionPolicyConditionEffect = "Block" | "RequireApproval" | "ScorePenalty" | "Warning";

export type ActionPolicyConditionSubject =
  | "ActorUserId"
  | "AgentUserId"
  | "TenantId"
  | "ActionKey"
  | "ToolKey"
  | "ConnectorKey"
  | "PreferredCloud"
  | "PayloadField"
  | "Amount"
  | "DataSensitivity"
  | "ResourceIdentity"
  | "BeforeValue"
  | "AfterValue"
  | "ChangedField";

export type ActionPolicyConditionOperator =
  | "Equals"
  | "NotEquals"
  | "Contains"
  | "StartsWith"
  | "In"
  | "GreaterThan"
  | "GreaterThanOrEqual"
  | "LessThan"
  | "LessThanOrEqual"
  | "Exists"
  | "Missing";

export type ConfidenceBand = "Low" | "Medium" | "High" | "VeryHigh";

export type GovernanceDecisionOutcome = "AllowQueue" | "RequireApproval" | "Blocked";

export type ToolSourceType = "SeededAction" | "CustomerDefined" | "Mcp" | "OpenApi";

export type ActionWebhookDeliveryStatus =
  | "Pending"
  | "Processing"
  | "Succeeded"
  | "RetryScheduled"
  | "DeadLettered";

export interface ExternalActionRequest {
  actionKey: string;
  tenantId?: string;
  summary?: string;
  payload?: unknown;
  payloadJson?: string;
  dryRun?: boolean;
  preferredCloud?: CloudProvider;
  requestedByUserId?: string;
  requestedByDisplayName?: string;
  source?: string;
  sourceRecordId?: string;
}

export interface ExternalActionRequestResponse {
  runId: string;
  actionKey: string;
  connectorKey: string;
  tenantId: string;
  status: ActionRunStatus;
  applied?: boolean | null;
  executionMode?: ExecutionMode;
  queued: boolean;
  requiresApproval: boolean;
  approvalId?: string | null;
  payloadJson?: string;
  payloadSha256?: string;
  riskLevel: ActionRiskLevel;
  governanceConfidenceBand: ConfidenceBand;
  governanceReadinessScore: number;
  governanceReason: string;
  changeSummary: string;
  previewAvailable: boolean;
  simulationRecommended: boolean;
  rollbackPlanAvailable: boolean;
  policyConditionMatches: ExternalPolicyConditionMatchResponse[];
  approvalMatrixMatches: ExternalApprovalMatrixMatchResponse[];
  requestedAtUtc: string;
  lastUpdatedAtUtc: string;
  replayedFromIdempotencyKey: boolean;
}

export interface ExternalPolicyConditionMatchResponse {
  key: string;
  description: string;
  effect: ActionPolicyConditionEffect;
  message: string;
  actualValue: string;
  scorePenalty: number;
}

export interface ExternalPolicyConditionWriteRequest {
  changeReason?: string;
  conditions: ExternalPolicyConditionWriteModel[];
}

export interface ExternalPolicyConditionWriteModel {
  key: string;
  description?: string;
  isEnabled?: boolean;
  subject: ActionPolicyConditionSubject;
  operator: ActionPolicyConditionOperator;
  expectedValue?: string;
  payloadField?: string;
  effect: ActionPolicyConditionEffect;
  scorePenalty?: number;
  message?: string;
}

export interface ExternalPolicyConditionResponse {
  key: string;
  description: string;
  isEnabled: boolean;
  subject: ActionPolicyConditionSubject;
  operator: ActionPolicyConditionOperator;
  expectedValue: string;
  payloadField: string;
  effect: ActionPolicyConditionEffect;
  scorePenalty: number;
  message: string;
}

export interface ExternalPolicyConditionListResponse {
  tenantId: string;
  actionKey: string;
  displayName: string;
  version: number;
  updatedByUserId: string;
  updateReason: string;
  restoredFromVersion?: number | null;
  updatedAtUtc: string;
  conditions: ExternalPolicyConditionResponse[];
}

export interface ExternalApprovalMatrixWriteRequest {
  changeReason?: string;
  rules: ExternalApprovalMatrixRuleWriteModel[];
}

export interface ExternalApprovalMatrixRuleWriteModel {
  key: string;
  description?: string;
  isEnabled?: boolean;
  priority?: number;
  conditions?: ExternalApprovalMatrixConditionWriteModel[];
  requiredReviewerRoles?: string[];
  minimumApproverCount?: number;
  requireDistinctApprovers?: boolean;
  expiresAfterMinutes?: number;
  escalateAfterMinutes?: number | null;
  escalateToRoles?: string[];
  message: string;
}

export interface ExternalApprovalMatrixConditionWriteModel {
  key: string;
  description?: string;
  subject: ActionPolicyConditionSubject;
  operator: ActionPolicyConditionOperator;
  expectedValue?: string;
  payloadField?: string;
}

export interface ExternalApprovalMatrixListResponse {
  tenantId: string;
  actionKey: string;
  displayName: string;
  version: number;
  updatedByUserId: string;
  updateReason: string;
  restoredFromVersion?: number | null;
  updatedAtUtc: string;
  rules: ExternalApprovalMatrixRuleResponse[];
}

export interface ExternalApprovalMatrixRuleResponse {
  key: string;
  description: string;
  isEnabled: boolean;
  priority: number;
  conditions: ExternalApprovalMatrixConditionResponse[];
  requiredReviewerRoles: string[];
  minimumApproverCount: number;
  requireDistinctApprovers: boolean;
  message: string;
}

export interface ExternalApprovalMatrixConditionResponse {
  key: string;
  description: string;
  subject: ActionPolicyConditionSubject;
  operator: ActionPolicyConditionOperator;
  expectedValue: string;
  payloadField: string;
}

export interface ExternalApprovalMatrixMatchResponse {
  key: string;
  description: string;
  priority: number;
  message: string;
  requiredReviewerRoles: string[];
  minimumApproverCount: number;
  requireDistinctApprovers: boolean;
  conditionMatches: ExternalApprovalMatrixConditionMatchResponse[];
}

export interface ExternalApprovalMatrixConditionMatchResponse {
  key: string;
  subject: ActionPolicyConditionSubject;
  actualValue: string;
}

export interface ExternalPolicyVersionListResponse {
  tenantId: string;
  actionKey: string;
  displayName: string;
  versions: ExternalPolicyVersionResponse[];
}

export interface ExternalPolicyVersionResponse {
  version: number;
  updatedByUserId: string;
  updatedAtUtc: string;
  changeSummary: string;
  restoredFromVersion?: number | null;
  conditionCount: number;
  approvalMatrixRuleCount: number;
}

export interface ExternalPolicyRollbackResponse {
  tenantId: string;
  actionKey: string;
  restoredFromVersion: number;
  newVersion: number;
  policy: ExternalPolicyConditionListResponse;
}

export interface ExternalPolicySimulationRequest {
  summary?: string;
  payloadJson?: string;
  requestedByUserId?: string;
  requestedByDisplayName?: string;
  preferredCloud?: CloudProvider;
  dryRun?: boolean;
  conditions?: ExternalPolicyConditionWriteModel[];
}

export interface ExternalPolicySimulationResponse {
  tenantId: string;
  actionKey: string;
  displayName: string;
  preferredCloud: CloudProvider;
  usedPublishedConditions: boolean;
  simulatedConditionCount: number;
  outcome: GovernanceDecisionOutcome;
  reason: string;
  allowsQueue: boolean;
  requiresApproval: boolean;
  isBlocked: boolean;
  readinessScore: number;
  confidenceBand: ConfidenceBand;
  payloadJsonValid: boolean;
  previewAvailable: boolean;
  rollbackPlanAvailable: boolean;
  evidenceFindings: ExternalPolicySimulationEvidenceFindingResponse[];
  warnings: string[];
  policyConditionMatches: ExternalPolicySimulationConditionMatchResponse[];
  approvalMatrixMatches: ExternalApprovalMatrixMatchResponse[];
  evaluatedAtUtc: string;
}

export interface ExternalApprovalMatrixSimulationRequest {
  summary?: string;
  payloadJson?: string;
  requestedByUserId?: string;
  requestedByDisplayName?: string;
  preferredCloud?: CloudProvider;
  dryRun?: boolean;
  rules?: ExternalApprovalMatrixRuleWriteModel[];
}

export interface ExternalApprovalMatrixSimulationResponse {
  tenantId: string;
  actionKey: string;
  displayName: string;
  preferredCloud: CloudProvider;
  usedPublishedApprovalMatrix: boolean;
  simulatedRuleCount: number;
  outcome: GovernanceDecisionOutcome;
  reason: string;
  allowsQueue: boolean;
  requiresApproval: boolean;
  isBlocked: boolean;
  readinessScore: number;
  confidenceBand: ConfidenceBand;
  payloadJsonValid: boolean;
  approvalMatrixMatches: ExternalApprovalMatrixMatchResponse[];
  evaluatedAtUtc: string;
}

export interface ExternalPolicySimulationEvidenceFindingResponse {
  key: string;
  description: string;
  satisfied: boolean;
  message: string;
}

export interface ExternalPolicySimulationConditionMatchResponse {
  key: string;
  description: string;
  effect: ActionPolicyConditionEffect;
  message: string;
  actualValue: string;
  scorePenalty: number;
}

export interface ExternalActionReviewRequest {
  tenantId?: string;
  note?: string;
  reviewerUserId?: string;
  reviewerDisplayName?: string;
  payloadSha256?: string;
  expectedPayloadSha256?: string;
}

export interface ExternalActionReviewResponse {
  runId: string;
  approvalId: string;
  payloadSha256?: string | null;
  approvalStatus: ActionApprovalStatus;
  runStatus: ActionRunStatus;
  reviewedByUserId: string;
  reviewedByDisplayName: string;
  reviewNote?: string | null;
  reviewedAtUtc?: string | null;
}

export interface ExternalActionEventResponse {
  id: string;
  runId: string;
  tenantId: string;
  actorUserId: string;
  eventType: string;
  payloadJson: string;
  occurredAtUtc: string;
}

export interface ExternalToolResponse {
  key: string;
  displayName: string;
  description: string;
  sourceType: ToolSourceType;
  sourceReference: string;
  version: string;
  connectorKey: string;
  metadata: Record<string, string>;
}

export interface ExternalActionContractResponse {
  key: string;
  actionKey: string;
  toolKey: string;
  connectorKey: string;
  displayName: string;
  category: string;
  description: string;
  riskLevel: ActionRiskLevel;
  requiresApproval: boolean;
  supportsDryRun: boolean;
  supportedClouds: CloudProvider[];
  rollbackSupportLevel: ActionRollbackSupportLevel;
  rollbackSummary: string;
  sourceType: ToolSourceType;
  sourceReference: string;
  inputSchemaJson: string;
  outputSchemaJson: string;
  policyBindingKey: string;
  metadata: Record<string, string>;
}

export interface ExternalActionContractRegistrationRequest {
  key: string;
  actionKey?: string;
  toolKey?: string;
  connectorKey: string;
  displayName: string;
  category?: string;
  description: string;
  riskLevel?: ActionRiskLevel;
  requiresApproval?: boolean;
  supportsDryRun?: boolean;
  supportedClouds?: CloudProvider[];
  rollbackSupportLevel?: ActionRollbackSupportLevel;
  rollbackSummary?: string;
  sourceReference?: string;
  inputSchemaJson: string;
  outputSchemaJson?: string;
  policyBindingKey?: string;
  metadata?: Record<string, string>;
}

export interface McpToolSyncItem {
  name: string;
  displayName?: string;
  description?: string;
  inputSchemaJson: string;
  outputSchemaJson?: string;
  metadata?: Record<string, string>;
}

export interface McpToolSyncRequest {
  serverKey: string;
  serverName?: string;
  serverUrl?: string;
  connectorKey: string;
  category?: string;
  riskLevel?: ActionRiskLevel;
  requiresApproval?: boolean;
  supportsDryRun?: boolean;
  supportedClouds?: CloudProvider[];
  rollbackSupportLevel?: ActionRollbackSupportLevel;
  rollbackSummary?: string;
  tools: McpToolSyncItem[];
  metadata?: Record<string, string>;
}

export interface McpToolSyncResponse {
  serverKey: string;
  importedCount: number;
  contracts: ExternalActionContractResponse[];
}

export interface OpenApiToolImportRequest {
  sourceKey: string;
  sourceName?: string;
  documentUrl?: string;
  documentJson?: string;
  connectorKey: string;
  category?: string;
  riskLevel?: ActionRiskLevel;
  requiresApproval?: boolean;
  supportsDryRun?: boolean;
  supportedClouds?: CloudProvider[];
  rollbackSupportLevel?: ActionRollbackSupportLevel;
  rollbackSummary?: string;
  metadata?: Record<string, string>;
}

export interface OpenApiToolImportResponse {
  sourceKey: string;
  importedCount: number;
  contracts: ExternalActionContractResponse[];
}

export interface ActionWebhookDeliveryResponse {
  id: string;
  eventId: string;
  endpointKey: string;
  endpointName: string;
  endpointUrl: string;
  tenantId: string;
  eventType: string;
  status: ActionWebhookDeliveryStatus;
  attempts: number;
  lastStatusCode?: number | null;
  createdAtUtc: string;
  updatedAtUtc: string;
  lastAttemptAtUtc?: string | null;
  nextAttemptAtUtc?: string | null;
  deliveredAtUtc?: string | null;
  lastError?: string | null;
}

export interface ActionPlaneClientOptions {
  baseUrl: string;
  apiKey?: string;
  defaultHeaders?: Record<string, string>;
  fetch?: typeof fetch;
}

export interface RequestOptions {
  signal?: AbortSignal;
  headers?: Record<string, string>;
}

export interface SubmitActionRequestOptions extends RequestOptions {
  idempotencyKey?: string;
}

export interface TenantScopedRequestOptions extends RequestOptions {
  tenantId?: string;
}

export interface DiscoveryRequestOptions extends RequestOptions {
  connectorKey?: string;
  sourceType?: ToolSourceType;
}

export interface WebhookDeliveryListOptions extends TenantScopedRequestOptions {
  status?: ActionWebhookDeliveryStatus;
  take?: number;
}

export class ActionPlaneApiError extends Error {
  public readonly status: number;
  public readonly body: unknown;

  public constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = "ActionPlaneApiError";
    this.status = status;
    this.body = body;
  }
}

export class ActionPlaneClient {
  private readonly baseUrl: string;
  private readonly apiKey?: string;
  private readonly defaultHeaders: Record<string, string>;
  private readonly fetchImpl: typeof fetch;

  public constructor(options: ActionPlaneClientOptions) {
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

  public submitActionRequest(
    request: ExternalActionRequest,
    options: SubmitActionRequestOptions = {}): Promise<ExternalActionRequestResponse> {
    const headers = options.idempotencyKey
      ? { ...options.headers, "Idempotency-Key": options.idempotencyKey }
      : options.headers;

    return this.request<ExternalActionRequestResponse>("/v1/action-requests", {
      method: "POST",
      body: request,
      headers,
      signal: options.signal
    });
  }

  public listActionContracts(
    options: DiscoveryRequestOptions = {}): Promise<ExternalActionContractResponse[]> {
    return this.request<ExternalActionContractResponse[]>(
      this.discoveryPath("/v1/action-contracts", options),
      {
        method: "GET",
        headers: options.headers,
        signal: options.signal
      });
  }

  public getActionContract(
    contractKey: string,
    options: RequestOptions = {}): Promise<ExternalActionContractResponse> {
    return this.request<ExternalActionContractResponse>(
      `/v1/action-contracts/${encodeURIComponent(requireNonBlank(contractKey, "contractKey"))}`,
      {
        method: "GET",
        headers: options.headers,
        signal: options.signal
      });
  }

  public registerActionContract(
    request: ExternalActionContractRegistrationRequest,
    options: RequestOptions = {}): Promise<ExternalActionContractResponse> {
    return this.request<ExternalActionContractResponse>("/v1/action-contracts", {
      method: "POST",
      body: request,
      headers: options.headers,
      signal: options.signal
    });
  }

  public upsertActionContract(
    contractKey: string,
    request: ExternalActionContractRegistrationRequest,
    options: RequestOptions = {}): Promise<ExternalActionContractResponse> {
    return this.request<ExternalActionContractResponse>(
      `/v1/action-contracts/${encodeURIComponent(requireNonBlank(contractKey, "contractKey"))}`,
      {
        method: "PUT",
        body: request,
        headers: options.headers,
        signal: options.signal
      });
  }

  public importMcpTools(
    request: McpToolSyncRequest,
    options: RequestOptions = {}): Promise<McpToolSyncResponse> {
    return this.request<McpToolSyncResponse>("/v1/action-contracts/mcp/import", {
      method: "POST",
      body: request,
      headers: options.headers,
      signal: options.signal
    });
  }

  public importOpenApiTools(
    request: OpenApiToolImportRequest,
    options: RequestOptions = {}): Promise<OpenApiToolImportResponse> {
    return this.request<OpenApiToolImportResponse>("/v1/action-contracts/openapi/import", {
      method: "POST",
      body: request,
      headers: options.headers,
      signal: options.signal
    });
  }

  public deleteActionContract(
    contractKey: string,
    options: RequestOptions = {}): Promise<void> {
    return this.request<void>(
      `/v1/action-contracts/${encodeURIComponent(requireNonBlank(contractKey, "contractKey"))}`,
      {
        method: "DELETE",
        headers: options.headers,
        signal: options.signal
      });
  }

  public listPolicyConditions(
    actionKey: string,
    options: RequestOptions = {}): Promise<ExternalPolicyConditionListResponse> {
    return this.request<ExternalPolicyConditionListResponse>(
      `/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/conditions`,
      {
        method: "GET",
        headers: options.headers,
        signal: options.signal
      });
  }

  public replacePolicyConditions(
    actionKey: string,
    request: ExternalPolicyConditionWriteRequest,
    options: RequestOptions = {}): Promise<ExternalPolicyConditionListResponse> {
    return this.request<ExternalPolicyConditionListResponse>(
      `/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/conditions`,
      {
        method: "PUT",
        body: request,
        headers: options.headers,
        signal: options.signal
      });
  }

  public listPolicyVersions(
    actionKey: string,
    options: RequestOptions & { limit?: number } = {}): Promise<ExternalPolicyVersionListResponse> {
    const limitQuery = options.limit === undefined ? "" : `?limit=${encodeURIComponent(String(options.limit))}`;
    return this.request<ExternalPolicyVersionListResponse>(
      `/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/versions${limitQuery}`,
      {
        method: "GET",
        headers: options.headers,
        signal: options.signal
      });
  }

  public rollbackPolicyVersion(
    actionKey: string,
    version: number,
    options: RequestOptions = {}): Promise<ExternalPolicyRollbackResponse> {
    if (!Number.isInteger(version) || version < 1) {
      throw new Error("version must be a positive integer");
    }

    return this.request<ExternalPolicyRollbackResponse>(
      `/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/versions/${encodeURIComponent(String(version))}/rollback`,
      {
        method: "POST",
        headers: options.headers,
        signal: options.signal
      });
  }

  public simulatePolicyConditions(
    actionKey: string,
    request: ExternalPolicySimulationRequest,
    options: RequestOptions = {}): Promise<ExternalPolicySimulationResponse> {
    return this.request<ExternalPolicySimulationResponse>(
      `/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/conditions/simulate`,
      {
        method: "POST",
        body: request,
        headers: options.headers,
        signal: options.signal
      });
  }

  public listApprovalMatrix(
    actionKey: string,
    options: RequestOptions = {}): Promise<ExternalApprovalMatrixListResponse> {
    return this.request<ExternalApprovalMatrixListResponse>(
      `/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/approval-matrix`,
      {
        method: "GET",
        headers: options.headers,
        signal: options.signal
      });
  }

  public replaceApprovalMatrix(
    actionKey: string,
    request: ExternalApprovalMatrixWriteRequest,
    options: RequestOptions = {}): Promise<ExternalApprovalMatrixListResponse> {
    return this.request<ExternalApprovalMatrixListResponse>(
      `/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/approval-matrix`,
      {
        method: "PUT",
        body: request,
        headers: options.headers,
        signal: options.signal
      });
  }

  public simulateApprovalMatrix(
    actionKey: string,
    request: ExternalApprovalMatrixSimulationRequest,
    options: RequestOptions = {}): Promise<ExternalApprovalMatrixSimulationResponse> {
    return this.request<ExternalApprovalMatrixSimulationResponse>(
      `/v1/governance/policies/${encodeURIComponent(requireNonBlank(actionKey, "actionKey"))}/approval-matrix/simulate`,
      {
        method: "POST",
        body: request,
        headers: options.headers,
        signal: options.signal
      });
  }

  public listTools(
    options: DiscoveryRequestOptions = {}): Promise<ExternalToolResponse[]> {
    return this.request<ExternalToolResponse[]>(
      this.discoveryPath("/v1/tools", options),
      {
        method: "GET",
        headers: options.headers,
        signal: options.signal
      });
  }

  public getTool(
    toolKey: string,
    options: RequestOptions = {}): Promise<ExternalToolResponse> {
    return this.request<ExternalToolResponse>(
      `/v1/tools/${encodeURIComponent(requireNonBlank(toolKey, "toolKey"))}`,
      {
        method: "GET",
        headers: options.headers,
        signal: options.signal
      });
  }

  public listWebhookDeliveries(
    options: WebhookDeliveryListOptions = {}): Promise<ActionWebhookDeliveryResponse[]> {
    return this.request<ActionWebhookDeliveryResponse[]>(this.webhookDeliveriesPath(options), {
      method: "GET",
      headers: options.headers,
      signal: options.signal
    });
  }

  public getWebhookDelivery(
    deliveryId: string,
    options: TenantScopedRequestOptions = {}): Promise<ActionWebhookDeliveryResponse> {
    return this.request<ActionWebhookDeliveryResponse>(
      this.webhookDeliveryPath(deliveryId, options.tenantId),
      {
        method: "GET",
        headers: options.headers,
        signal: options.signal
      });
  }

  public replayWebhookDelivery(
    deliveryId: string,
    options: TenantScopedRequestOptions = {}): Promise<ActionWebhookDeliveryResponse> {
    return this.request<ActionWebhookDeliveryResponse>(
      this.webhookDeliveryReplayPath(deliveryId, options.tenantId),
      {
        method: "POST",
        headers: options.headers,
        signal: options.signal
      });
  }

  public getActionRequest(
    runId: string,
    options: TenantScopedRequestOptions = {}): Promise<ExternalActionRequestResponse> {
    return this.request<ExternalActionRequestResponse>(this.runPath(runId, options.tenantId), {
      method: "GET",
      headers: options.headers,
      signal: options.signal
    });
  }

  public listActionRequestEvents(
    runId: string,
    options: TenantScopedRequestOptions = {}): Promise<ExternalActionEventResponse[]> {
    return this.request<ExternalActionEventResponse[]>(this.runEventsPath(runId, options.tenantId), {
      method: "GET",
      headers: options.headers,
      signal: options.signal
    });
  }

  public approveActionRequest(
    runId: string,
    request: ExternalActionReviewRequest = {},
    options: RequestOptions = {}): Promise<ExternalActionReviewResponse> {
    return this.reviewActionRequest(runId, "approve", request, options);
  }

  public rejectActionRequest(
    runId: string,
    request: ExternalActionReviewRequest = {},
    options: RequestOptions = {}): Promise<ExternalActionReviewResponse> {
    return this.reviewActionRequest(runId, "reject", request, options);
  }

  private reviewActionRequest(
    runId: string,
    action: "approve" | "reject",
    request: ExternalActionReviewRequest,
    options: RequestOptions): Promise<ExternalActionReviewResponse> {
    const resolvedHash = request.expectedPayloadSha256 ?? request.payloadSha256;
    const body: ExternalActionReviewRequest = resolvedHash
      ? { ...request, expectedPayloadSha256: resolvedHash, payloadSha256: resolvedHash }
      : request;
    return this.request<ExternalActionReviewResponse>(`${this.runPath(runId)}/${action}`, {
      method: "POST",
      body,
      headers: options.headers,
      signal: options.signal
    });
  }

  private async request<T>(
    path: string,
    options: {
      method: "DELETE" | "GET" | "POST" | "PUT";
      body?: unknown;
      headers?: Record<string, string>;
      signal?: AbortSignal;
    }): Promise<T> {
    const headers: Record<string, string> = {
      Accept: "application/json",
      ...this.defaultHeaders,
      ...options.headers
    };

    if (this.apiKey && !headers["X-ActionPlane-Agent-Key"] && !headers.Authorization) {
      headers["X-ActionPlane-Agent-Key"] = this.apiKey;
    }

    let body: string | undefined;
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
      throw new ActionPlaneApiError(
        `ActionPlane API request failed with HTTP ${response.status}.`,
        response.status,
        errorBody);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return await response.json() as T;
  }

  private runPath(runId: string, tenantId?: string): string {
    const path = `/v1/action-requests/${encodeURIComponent(requireNonBlank(runId, "runId"))}`;
    return tenantId && tenantId.trim().length > 0
      ? `${path}?tenantId=${encodeURIComponent(tenantId.trim())}`
      : path;
  }

  private runEventsPath(runId: string, tenantId?: string): string {
    const path = `/v1/action-requests/${encodeURIComponent(requireNonBlank(runId, "runId"))}/events`;
    return tenantId && tenantId.trim().length > 0
      ? `${path}?tenantId=${encodeURIComponent(tenantId.trim())}`
      : path;
  }

  private webhookDeliveriesPath(options: WebhookDeliveryListOptions): string {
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

  private webhookDeliveryPath(deliveryId: string, tenantId?: string): string {
    const path = `/v1/webhook-deliveries/${encodeURIComponent(requireNonBlank(deliveryId, "deliveryId"))}`;
    return tenantId && tenantId.trim().length > 0
      ? `${path}?tenantId=${encodeURIComponent(tenantId.trim())}`
      : path;
  }

  private webhookDeliveryReplayPath(deliveryId: string, tenantId?: string): string {
    const path = `/v1/webhook-deliveries/${encodeURIComponent(requireNonBlank(deliveryId, "deliveryId"))}/replay`;
    return tenantId && tenantId.trim().length > 0
      ? `${path}?tenantId=${encodeURIComponent(tenantId.trim())}`
      : path;
  }

  private discoveryPath(basePath: string, options: DiscoveryRequestOptions): string {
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

  private toUrl(path: string): string {
    return `${this.baseUrl}${path}`;
  }
}

function requireNonBlank(value: string, name: string): string {
  if (!value || value.trim().length === 0) {
    throw new Error(`${name} is required.`);
  }

  return value.trim();
}

async function readResponseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

export class ActionRejectedError extends Error {
  readonly runId: string;
  readonly approvalId?: string;
  readonly status: string;
  readonly executionMode?: string;

  constructor(message: string, details: { runId: string; approvalId?: string; status: string; executionMode?: string }) {
    super(message);
    this.name = "ActionRejectedError";
    this.runId = details.runId;
    this.approvalId = details.approvalId;
    this.status = details.status;
    this.executionMode = details.executionMode;
  }
}

export class ActionFailedError extends Error {
  readonly runId: string;
  readonly approvalId?: string;
  readonly status: string;
  readonly executionMode?: string;

  constructor(message: string, details: { runId: string; approvalId?: string; status: string; executionMode?: string }) {
    super(message);
    this.name = "ActionFailedError";
    this.runId = details.runId;
    this.approvalId = details.approvalId;
    this.status = details.status;
    this.executionMode = details.executionMode;
  }
}

export interface GovernedActionWaitOptions {
  timeoutMs: number;
  pollMs?: number;
}

export interface GovernedActionOptions {
  actionKey: string;
  summary: string;
  payload: unknown;
  idempotencyKey?: string;
  tenantId?: string;
  dryRun?: boolean;
  wait?: GovernedActionWaitOptions;
}

export interface GovernedActionResult {
  status: "completed" | "pending_approval" | "queued" | "running" | string;
  runId: string;
  applied: boolean;
  executionMode: string;
  approvalId?: string;
}

// The REST API serializes run status as the enum's number (2 = PendingApproval, 5 = Completed),
// while the OpenAPI document and the ActionRunStatus type describe names. Accept both.
const RunStatusNames: Record<number, ActionRunStatus> = {
  1: "Draft",
  2: "PendingApproval",
  3: "Queued",
  4: "Running",
  5: "Completed",
  6: "Failed",
  7: "Rejected"
};

/** Returns the run status name ("PendingApproval", "Completed", ...) for a numeric or named status. */
export function normalizeRunStatus(value: unknown): string {
  if (typeof value === "number") {
    return RunStatusNames[value] ?? String(value);
  }
  const text = String(value ?? "").trim();
  return /^\d+$/.test(text) ? RunStatusNames[Number(text)] ?? text : text;
}

function toResultStatus(status: string): string {
  return status === "PendingApproval" ? "pending_approval" : status.toLowerCase();
}

export async function governedAction(
  client: ActionPlaneClient,
  options: GovernedActionOptions
): Promise<GovernedActionResult> {
  const payloadJson = typeof options.payload === "string" ? options.payload : JSON.stringify(options.payload ?? {});
  const submitted = await client.submitActionRequest(
    {
      actionKey: options.actionKey,
      summary: options.summary,
      payloadJson,
      tenantId: options.tenantId,
      dryRun: options.dryRun
    },
    options.idempotencyKey ? { idempotencyKey: options.idempotencyKey } : undefined
  );

  let runId = submitted.runId;
  let status = normalizeRunStatus(submitted.status);
  let applied = Boolean(submitted.applied);
  let executionMode = submitted.executionMode ?? "";
  let approvalId = submitted.approvalId ?? undefined;
  let failureReason = submitted.governanceReason ?? undefined;

  const checkTerminal = (): GovernedActionResult | null => {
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
