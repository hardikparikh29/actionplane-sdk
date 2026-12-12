import { ActionPlaneClient, governedAction } from "../../sdks/typescript/dist/index.js";

/**
 * Builds a Vercel AI SDK tool definition ({ description, inputSchema, execute })
 * whose execute handler routes writes through ActionPlane's governedAction helper.
 *
 * In a full app, pass `inputSchema: z.object({ opportunityId: z.string(), stageName: z.string() })`
 * to `tool(...)` from the `ai` package.
 */
export function createUpdateOpportunityTool(client, waitOptions) {
  return {
    description: "Update a Salesforce opportunity stage through ActionPlane governance and human approval.",
    inputSchema: {
      type: "object",
      properties: {
        opportunityId: { type: "string" },
        stageName: { type: "string" },
        idempotencyKey: { type: "string" }
      },
      required: ["opportunityId", "stageName"]
    },
    execute: async ({ opportunityId, stageName, idempotencyKey }) => {
      return governedAction(client, {
        actionKey: "salesforce.update-opportunity",
        summary: `Update opportunity ${opportunityId} to ${stageName}`,
        payload: {
          opportunityId,
          changes: { StageName: stageName }
        },
        idempotencyKey,
        wait: waitOptions
      });
    }
  };
}

export function createClient(baseUrl, apiKey) {
  return new ActionPlaneClient({ baseUrl, apiKey });
}
