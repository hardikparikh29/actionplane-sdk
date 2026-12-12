# Codex, Antigravity and Grok Build: check each tool call with ActionPlane

Codex, Antigravity and Grok Build (formerly Cursor) can check with ActionPlane before they call a tool on an MCP
server. ActionPlane applies your workspace's rules, then lets the call through, blocks it, or holds it until someone
approves it. These are the same rules Claude Code uses, so one rule covers a tool in every agent. Every call is
recorded, along with whether it worked.

The agent makes the change itself. ActionPlane records the change but can't undo it.

## How it works

These agents' hooks can only run a command on your computer, so ActionPlane gives you a short script to run. Before
each tool call, the agent runs the script, the script asks ActionPlane, and it passes ActionPlane's answer back. After
the call, the script tells ActionPlane whether it worked.

If anything goes wrong before a call (no key, no network, ActionPlane down, or an answer that didn't come from
ActionPlane), the script refuses the call rather than let it through unchecked. A report after a call never blocks
anything.

The script needs `sh` and `curl`, so it works on macOS and Linux.

## What happens to a tool call

| The tool | What ActionPlane does by default |
| --- | --- |
| Only reads, going by its name (`get_record`, `search_issues`, `list_accounts`) | Lets it through and records it |
| Looks like it changes something (`update_record`, `create_refund`, `send_message`, `delete_ticket`) | Holds it for approval |
| Has a name that doesn't say (`opportunity`, `sync`) | Holds it for approval |
| Matches a Block rule you added | Refuses it, with your rule's message |

A held call appears in **Approvals**. ActionPlane holds it for up to 3 minutes. If someone approves it in that time,
the agent goes ahead. If no one decides in time, the agent is told the call needs approval. Once it's approved, the
same call with the same input goes through when the agent tries again. Each approval lets one call through, and only
with the input that was approved.

To change these rules, see [Change the rules](claude-code.md#change-the-rules). Tools are named the same way in every
agent: `mcp__<server>__<tool>`, such as `mcp__salesforce__update_record`.

## Set it up

1. In ActionPlane, open **Agent keys** and create a key with the **ActionSubmitter** role.
2. Install the script. The commands are in **Integrations → Codex, Antigravity and Grok Build**, with your ActionPlane
   address:

   ```sh
   mkdir -p ~/.actionplane
   curl -fsSL https://YOUR-ACTIONPLANE-ADDRESS/v1/agent-hooks/agent-hook.sh -o ~/.actionplane/agent-hook.sh
   touch ~/.actionplane/agent-key && chmod 600 ~/.actionplane/agent-key
   ```

   The script is short; read it before you use it.
3. Paste your agent key into `~/.actionplane/agent-key`. Only you can read that file. The script reads the key from
   there, so desktop apps that don't see your shell's environment variables still find it. If
   `ACTIONPLANE_AGENT_KEY` is set, the script uses that instead.
4. Add the hooks for your agent, below.

### Codex

Save this as `~/.codex/hooks.json`, or as `.codex/hooks.json` in a trusted project:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "^mcp__",
        "hooks": [
          {
            "type": "command",
            "command": "sh \"$HOME/.actionplane/agent-hook.sh\" codex",
            "timeout": 210,
            "statusMessage": "Checking with ActionPlane"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "^mcp__",
        "hooks": [
          {
            "type": "command",
            "command": "sh \"$HOME/.actionplane/agent-hook.sh\" codex",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

Then run `/hooks` in Codex to review and trust the hooks. Codex skips new or changed hooks until you trust them.

- Codex lets a call through when its hook fails. The script avoids that by always answering, and refusing when it
  can't check.
- When ActionPlane allows a call, Codex's own approval settings still apply.
- Codex's hooks don't see hosted tools, such as web search.

### Antigravity

Save this as `.agents/hooks.json` in your project, or as `~/.gemini/config/hooks.json` for every project:

```json
{
  "actionplane": {
    "PreToolUse": [
      {
        "matcher": "call_mcp_tool|mcp_.*",
        "hooks": [
          {
            "type": "command",
            "command": "sh \"$HOME/.actionplane/agent-hook.sh\" antigravity",
            "timeout": 210
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "call_mcp_tool|mcp_.*",
        "hooks": [
          {
            "type": "command",
            "command": "sh \"$HOME/.actionplane/agent-hook.sh\" antigravity",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

- `call_mcp_tool|mcp_.*` covers MCP tools however Antigravity loads them.
- When ActionPlane allows a call, it answers `allow`, which leaves the decision to Antigravity's own settings. MCP
  tools you haven't set up in Antigravity still ask you first.

### Grok Build (formerly Cursor)

Grok Build kept Cursor's settings files. Save this as `.cursor/hooks.json` in your project, or as
`~/.cursor/hooks.json` for every project:

```json
{
  "version": 1,
  "hooks": {
    "beforeMCPExecution": [
      {
        "command": "sh \"$HOME/.actionplane/agent-hook.sh\" grok-build",
        "timeout": 210,
        "failClosed": true
      }
    ],
    "afterMCPExecution": [
      {
        "command": "sh \"$HOME/.actionplane/agent-hook.sh\" grok-build",
        "timeout": 10
      }
    ]
  }
}
```

- `"failClosed": true` refuses the call if the script itself can't run.
- This is for Grok Build's desktop app. Grok Build's cloud agents don't run these hooks.
- Grok Build's terminal app also reads `.claude/settings.json`. ActionPlane's Claude Code settings are written for
  Claude Code, so don't count on them to stop calls in Grok Build's terminal app.

## What's recorded

For each call: the tool's name, its input, ActionPlane's decision, who approved or rejected it, and whether the agent
reported that it worked. ActionPlane doesn't record what the tool returned or the error text.

Grok Build doesn't say which call a report is about, so ActionPlane matches it to the earliest call it allowed with the
same tool and input.

A tool's input can be up to 64 KB. ActionPlane refuses larger calls because it can't review them.
