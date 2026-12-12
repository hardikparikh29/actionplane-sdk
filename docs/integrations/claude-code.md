# Claude Code: check each tool call with ActionPlane

Claude Code can check with ActionPlane before it calls a tool on an MCP server. ActionPlane applies your workspace's
rules, then lets the call through, blocks it, or holds it until someone approves it. Every call is recorded, along with
whether it worked.

Claude Code makes the change itself. ActionPlane records the change but can't undo it.

Using Codex, Antigravity or Grok Build? See [Codex, Antigravity and Grok Build](coding-agents.md). Using Microsoft
Copilot Studio? See [Microsoft Copilot Studio](copilot-studio.md).

## What happens to a tool call

| The tool | What ActionPlane does by default |
| --- | --- |
| Only reads, going by its name (`get_record`, `search_issues`, `list_accounts`) | Lets it through and records it |
| Looks like it changes something (`update_record`, `create_refund`, `send_message`, `delete_ticket`) | Holds it for approval |
| Has a name that doesn't say (`opportunity`, `sync`) | Holds it for approval |
| Matches a Block rule you added | Refuses it, with your rule's message |

A held call appears in **Approvals**. ActionPlane holds it for up to 3 minutes. If someone approves it in that time,
Claude Code goes ahead. If no one decides in time, Claude Code is told the call needs approval. Once it's approved, the
same call with the same input goes through when Claude Code tries again. Each approval lets one call through, and only
with the input that was approved.

When ActionPlane refuses a call, Claude Code is told why, with a link to the call in ActionPlane.

Calls that ActionPlane lets through still follow Claude Code's own permission settings.

## Set it up

You need Claude Code 2.1.295 or later.

1. In ActionPlane, open **Agent keys** and create a key with the **ActionSubmitter** role.
2. Put the key in the `ACTIONPLANE_AGENT_KEY` environment variable wherever Claude Code runs.
3. Add the settings from **Integrations → Claude Code** to `.claude/settings.json` in your project. They look like this,
   with your ActionPlane address:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "mcp__.*",
        "hooks": [
          {
            "type": "http",
            "url": "https://YOUR-ACTIONPLANE-ADDRESS/v1/agent-hooks/claude-code",
            "timeout": 210,
            "headers": { "X-ActionPlane-Agent-Key": "$ACTIONPLANE_AGENT_KEY" },
            "allowedEnvVars": ["ACTIONPLANE_AGENT_KEY"],
            "onFailure": "block"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "mcp__.*",
        "hooks": [
          {
            "type": "http",
            "url": "https://YOUR-ACTIONPLANE-ADDRESS/v1/agent-hooks/claude-code",
            "timeout": 10,
            "headers": { "X-ActionPlane-Agent-Key": "$ACTIONPLANE_AGENT_KEY" },
            "allowedEnvVars": ["ACTIONPLANE_AGENT_KEY"]
          }
        ]
      }
    ],
    "PostToolUseFailure": [
      {
        "matcher": "mcp__.*",
        "hooks": [
          {
            "type": "http",
            "url": "https://YOUR-ACTIONPLANE-ADDRESS/v1/agent-hooks/claude-code",
            "timeout": 10,
            "headers": { "X-ActionPlane-Agent-Key": "$ACTIONPLANE_AGENT_KEY" },
            "allowedEnvVars": ["ACTIONPLANE_AGENT_KEY"]
          }
        ]
      }
    ]
  }
}
```

- `"onFailure": "block"` refuses the call if ActionPlane can't be reached. Without it, Claude Code lets the call
  through unchecked.
- The timeout is longer than ActionPlane's 3-minute hold, so Claude Code gets ActionPlane's answer rather than timing out.
- `mcp__.*` covers tools on MCP servers, which is how Claude Code reaches other apps. To check Claude Code's built-in
  tools too, such as Bash and Edit, use `"*"` instead.

To make everyone in your organization use these settings, put them in Claude Code's managed settings and turn on
`allowManagedHooksOnly`, so people can't remove or replace them. See the
[Claude Code hooks documentation](https://code.claude.com/docs/en/hooks).

## Change the rules

Open **Governance** and choose **AI agent tool call**. Each call's details are available to your rules:

| Field | What it holds |
| --- | --- |
| `tool_name` | The full tool name, such as `mcp__salesforce__update_record` |
| `action_type` | `write`, `read` or `unknown`, from the words in the tool's name |
| `mcp_server` | The MCP server's name |
| `tool_input.<field>` | Anything the tool was called with, such as `tool_input.amount` |

For example:

- Block any tool whose `tool_name` contains `delete`.
- Hold every call to your billing server, reads included: `mcp_server` equals `billing`.
- Block any call where `tool_input.amount` is greater than `10000`.
- If your tools' names don't use common verbs, turn off the rule that holds tools whose names don't say what they do.

Rule changes apply to calls made after you save them.

## What's recorded

For each call: the tool's name, its input, ActionPlane's decision, who approved or rejected it, and whether Claude Code
reported that it worked. ActionPlane doesn't record what the tool returned or the error text.

A tool's input can be up to 64 KB. ActionPlane refuses larger calls because it can't review them.
