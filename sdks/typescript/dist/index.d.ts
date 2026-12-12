export type CloudProvider = "Azure" | "AWS";
export type ActionRunStatus = "Draft" | "PendingApproval" | "Queued" | "Running" | "Completed" | "Failed" | "Rejected";
export type ExecutionMode = "connector-execution" | "dry-run" | "simulation-fallback" | "not-applied" | "";
export type ActionApprovalStatus = "Pending" | "Approved" | "Rejected" | "Canceled";
export type ActionRiskLevel = "Low" | "Medium" | "High" | "Critical";
export type ActionRollbackSupportLevel = "None" | "Manual" | "Assisted" | "Automated";
export type ActionPolicyConditionEffect = "Block" | "RequireApproval" | "ScorePenalty" | "Warning";
export type ActionPolicyConditionSubject = "ActorUserId" | "AgentUserId" | "TenantId" | "ActionKey" | "ToolKey" | "ConnectorKey" | "PreferredCloud" | "PayloadField" | "Amount" | "DataSensitivity" | "ResourceIdentity" | "BeforeValue" | "AfterValue" | "ChangedField";
export type ActionPolicyConditionOperator = "Equals" | "NotEquals" | "Contains" | "StartsWith" | "In" | "GreaterThan" | "GreaterThanOrEqual" | "LessThan" | "LessThanOrEqual" | "Exists" | "Missing";
export type ConfidenceBand = "Low" | "Medium" | "High" | "VeryHigh";
export type GovernanceDecisionOutcome = "AllowQueue" | "RequireApproval" | "Blocked";
export type ToolSourceType = "SeededAction" | "CustomerDefined" | "Mcp" | "OpenApi";
export type ActionWebhookDeliveryStatus = "Pending" | "Processing" | "Succeeded" | "RetryScheduled" | "DeadLettered";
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
export declare class ActionPlaneApiError extends Error {
    readonly status: number;
    readonly body: unknown;
    constructor(message: string, status: number, body: unknown);
}
export declare class ActionPlaneClient {
    private readonly baseUrl;
    private readonly apiKey?;
    private readonly defaultHeaders;
    private readonly fetchImpl;
    constructor(options: ActionPlaneClientOptions);
    submitActionRequest(request: ExternalActionRequest, options?: SubmitActionRequestOptions): Promise<ExternalActionRequestResponse>;
    listActionContracts(options?: DiscoveryRequestOptions): Promise<ExternalActionContractResponse[]>;
    getActionContract(contractKey: string, options?: RequestOptions): Promise<ExternalActionContractResponse>;
    registerActionContract(request: ExternalActionContractRegistrationRequest, options?: RequestOptions): Promise<ExternalActionContractResponse>;
    upsertActionContract(contractKey: string, request: ExternalActionContractRegistrationRequest, options?: RequestOptions): Promise<ExternalActionContractResponse>;
    importMcpTools(request: McpToolSyncRequest, options?: RequestOptions): Promise<McpToolSyncResponse>;
    importOpenApiTools(request: OpenApiToolImportRequest, options?: RequestOptions): Promise<OpenApiToolImportResponse>;
    deleteActionContract(contractKey: string, options?: RequestOptions): Promise<void>;
    listPolicyConditions(actionKey: string, options?: RequestOptions): Promise<ExternalPolicyConditionListResponse>;
    replacePolicyConditions(actionKey: string, request: ExternalPolicyConditionWriteRequest, options?: RequestOptions): Promise<ExternalPolicyConditionListResponse>;
    listPolicyVersions(actionKey: string, options?: RequestOptions & {
        limit?: number;
    }): Promise<ExternalPolicyVersionListResponse>;
    rollbackPolicyVersion(actionKey: string, version: number, options?: RequestOptions): Promise<ExternalPolicyRollbackResponse>;
    simulatePolicyConditions(actionKey: string, request: ExternalPolicySimulationRequest, options?: RequestOptions): Promise<ExternalPolicySimulationResponse>;
    listApprovalMatrix(actionKey: string, options?: RequestOptions): Promise<ExternalApprovalMatrixListResponse>;
    replaceApprovalMatrix(actionKey: string, request: ExternalApprovalMatrixWriteRequest, options?: RequestOptions): Promise<ExternalApprovalMatrixListResponse>;
    simulateApprovalMatrix(actionKey: string, request: ExternalApprovalMatrixSimulationRequest, options?: RequestOptions): Promise<ExternalApprovalMatrixSimulationResponse>;
    listTools(options?: DiscoveryRequestOptions): Promise<ExternalToolResponse[]>;
    getTool(toolKey: string, options?: RequestOptions): Promise<ExternalToolResponse>;
    listWebhookDeliveries(options?: WebhookDeliveryListOptions): Promise<ActionWebhookDeliveryResponse[]>;
    getWebhookDelivery(deliveryId: string, options?: TenantScopedRequestOptions): Promise<ActionWebhookDeliveryResponse>;
    replayWebhookDelivery(deliveryId: string, options?: TenantScopedRequestOptions): Promise<ActionWebhookDeliveryResponse>;
    getActionRequest(runId: string, options?: TenantScopedRequestOptions): Promise<ExternalActionRequestResponse>;
    listActionRequestEvents(runId: string, options?: TenantScopedRequestOptions): Promise<ExternalActionEventResponse[]>;
    approveActionRequest(runId: string, request?: ExternalActionReviewRequest, options?: RequestOptions): Promise<ExternalActionReviewResponse>;
    rejectActionRequest(runId: string, request?: ExternalActionReviewRequest, options?: RequestOptions): Promise<ExternalActionReviewResponse>;
    private reviewActionRequest;
    private request;
    private runPath;
    private runEventsPath;
    private webhookDeliveriesPath;
    private webhookDeliveryPath;
    private webhookDeliveryReplayPath;
    private discoveryPath;
    private toUrl;
}
export declare class ActionRejectedError extends Error {
    readonly runId: string;
    readonly approvalId?: string;
    readonly status: string;
    readonly executionMode?: string;
    constructor(message: string, details: {
        runId: string;
        approvalId?: string;
        status: string;
        executionMode?: string;
    });
}
export declare class ActionFailedError extends Error {
    readonly runId: string;
    readonly approvalId?: string;
    readonly status: string;
    readonly executionMode?: string;
    constructor(message: string, details: {
        runId: string;
        approvalId?: string;
        status: string;
        executionMode?: string;
    });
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
/** Returns the run status name ("PendingApproval", "Completed", ...) for a numeric or named status. */
export declare function normalizeRunStatus(value: unknown): string;
export declare function governedAction(client: ActionPlaneClient, options: GovernedActionOptions): Promise<GovernedActionResult>;
