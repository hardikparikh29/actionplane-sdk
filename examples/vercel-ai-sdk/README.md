# Vercel AI SDK + ActionPlane Example

Demonstrates wrapping an enterprise write tool (`salesforce.update-opportunity`) using the Vercel AI SDK `tool({ description, inputSchema, execute })` pattern where `execute` delegates to ActionPlane's `governedAction` helper.

- **Reference docs:** https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling

## Run the mocked HTTP test

```bash
cd sdks/typescript && npm run build
node examples/vercel-ai-sdk/test.mjs
```
