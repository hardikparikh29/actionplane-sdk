# Claude Agent SDK `PreToolUse` Hook + ActionPlane Example

Demonstrates a Claude Agent SDK `PreToolUse` hook that intercepts write tool calls, submits them to ActionPlane via `governedAction`, and returns `permissionDecision: "deny"` so the direct unapproved write never runs.

- **Reference docs:** https://docs.anthropic.com/en/docs/agent-sdk/hooks

## Run the mocked HTTP test

```bash
cd sdks/typescript && npm run build
node examples/claude-agent-sdk/test.mjs
```
