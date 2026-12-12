import { governedAction } from "../../sdks/typescript/dist/index.js";

const WRITE_TOOL_MAP = {
  salesforce_update_opportunity: "salesforce.update-opportunity",
  servicenow_close_ticket: "support.close-ticket"
};

/**
 * Claude Agent SDK PreToolUse hook:
 * - Read-only tools return {} (allow).
 * - Mapped write tools are routed to ActionPlane and the direct tool call is denied
 *   via hookSpecificOutput.permissionDecision = "deny".
 */
export function createActionPlanePreToolUseHook(client) {
  return async (inputData) => {
    const toolName = inputData?.tool_name;
    const actionKey = WRITE_TOOL_MAP[toolName];
    if (!actionKey) {
      return {};
    }

    const result = await governedAction(client, {
      actionKey,
      summary: `Claude Agent SDK intercepted ${toolName}`,
      payload: inputData.tool_input ?? {}
    });

    return {
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: `Direct write blocked and routed to ActionPlane (runId=${result.runId}, status=${result.status}, approvalId=${result.approvalId ?? "none"}).`
      }
    };
  };
}
