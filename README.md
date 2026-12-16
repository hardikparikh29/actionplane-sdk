# ActionPlane SDKs, Agent Examples & Approval Hooks

[ActionPlane](https://www.actionplane.ai) is a control plane for AI-initiated enterprise writes. It sits between AI agents and production CRM, ITSM, and ERP systems — adding field-level previews, deterministic policy checks, human approvals with SHA-256 payload binding, immutable audit trails, and compensating rollback.

## What's in this repository

- **TypeScript SDK (`sdks/typescript`):** `@actionplane/client` — zero-dependency MIT client (Node ≥ 18)
- **Python SDK (`sdks/python`):** `actionplane-client` — stdlib-only MIT client (Python ≥ 3.10)
- **Framework Examples (`examples/`):**
  - [Claude Agent SDK](examples/claude-agent-sdk/README.md) (`PreToolUse` hook)
  - [LangGraph (Python)](examples/langgraph-python/README.md)
  - [OpenAI Agents SDK (Python)](examples/openai-agents-python/README.md)
  - [Vercel AI SDK](examples/vercel-ai-sdk/README.md)
- **Coding-Agent Approval Hooks (`docs/integrations/`):**
  - [Claude Code](docs/integrations/claude-code.md) — HTTP `PreToolUse` / `PostToolUse` hook (`/v1/agent-hooks/claude-code`)
  - [Codex, Antigravity & Grok Build](docs/integrations/coding-agents.md) — fail-closed local command hook (`/v1/agent-hooks/agent-hook.sh`)
- **Remote MCP Server (`server.json`):** `https://www.actionplane.ai/mcp` (Streamable HTTP; Official MCP Registry: [`ai.actionplane/mcp`](https://registry.modelcontextprotocol.io/v0.1/servers/ai.actionplane%2Fmcp/versions/1.0.0))

## Remote MCP Quickstart

Connect any Streamable HTTP MCP client to `https://www.actionplane.ai/mcp`:

- **Unauthenticated (no credentials required):** exposes `actionplane_analyze_action` for deterministic field diffs, connector-aware policy checks, risk scoring, and rollback planning.
- **Authenticated (`X-ActionPlane-Agent-Key: apk_...` or `Authorization: Bearer apk_...`):** exposes `actionplane_propose_action`, `actionplane_get_approval`, `actionplane_apply_preview`, `actionplane_rollback_run`, and typed `ap_*` action tools. Agent keys can propose actions and never self-approve them.

## Quick Links

- [Interactive MCP & API Playground (no credentials)](https://www.actionplane.ai/platform)
- [Free Deterministic Payload Analyzer](https://www.actionplane.ai/analyze)
- [Zero-Auth Sandbox Walkthrough](https://www.actionplane.ai/try-without-credentials)
- [OpenAPI v1 Spec](https://www.actionplane.ai/openapi/v1.json)
- [Supported Connectors (12 sandbox-ready CRM/ITSM + 5 staged ERP)](https://www.actionplane.ai/connectors)
- [Pricing (Free Developer → Scale)](https://www.actionplane.ai/pricing)
- [Security & Data Handling](https://www.actionplane.ai/security-and-data-handling)
- [Live Product Demo (0:51)](https://www.youtube.com/watch?v=mPHI77ejf7A)

## Official Profiles & Resources

- **Official MCP Registry:** [ai.actionplane/mcp (v1.0.0)](https://registry.modelcontextprotocol.io/v0.1/servers/ai.actionplane%2Fmcp/versions/1.0.0)
- **LobeHub MCP Marketplace:** [ActionPlane on LobeHub MCP](https://lobehub.com/mcp/hardikparikh29-actionplane-sdk)
- **Context7 Documentation Index:** [ActionPlane SDKs on Context7](https://context7.com/hardikparikh29/actionplane-sdk)
- **Glama MCP Connector:** [ActionPlane on Glama](https://glama.ai/mcp/connectors/ai.actionplane/mcp)
- **Whop Storefront (Free Developer):** [ActionPlane on Whop](https://whop.com/actionplane/) · [Free Developer Listing](https://whop.com/actionplane/actionplane-free-developer/)
- **Slides.com Overview Deck:** [ActionPlane — Control Plane for AI Agent Writes](https://slides.com/gixo/actionplane)
- **Heyzine Flipbook Overview:** [ActionPlane — Control Plane for AI-Initiated Enterprise Writes (2026)](https://heyzine.com/flip-book/1773c34ad1.html)
- **The Org Company Profile:** [ActionPlane Org Chart on The Org](https://theorg.com/org/actionplane)
- **F6S Software Profile:** [ActionPlane on F6S](https://www.f6s.com/software/actionplane)
- **SaaSHub Profile (Verified):** [ActionPlane on SaaSHub](https://www.saashub.com/actionplane)
- **PricingSaaS Profile:** [ActionPlane Pricing on PricingSaaS](https://pricingsaas.com/companies/actionplane)
- **Official Link Hubs:** [ActionPlane on Linktree](https://linktr.ee/gixo.ai) · [ActionPlane on Beacons.ai](https://beacons.ai/gixoai)
- **Launch Listings:** [ActionPlane on DevHunt](https://devhunt.org/tool/actionplane) · [ActionPlane on PeerPush](https://peerpush.com/p/actionplane) · [ActionPlane on SideProjectors](https://www.sideprojectors.com/project/122741/actionplane)
- **DEV Community Engineering Article:** [Shipping Stateless Streamable HTTP Remote MCP Servers with OAuth 2.1 and Preview-Before-Apply Safety](https://dev.to/hardikparikh29/shipping-stateless-streamable-http-remote-mcp-servers-with-oauth-21-and-preview-before-apply-safety-1k9n)
- **Zenodo Open-Access Technical Overview (CERN):** [ActionPlane Control Plane & MCP Overview (2026)](https://zenodo.org/records/25260075) · DOI [`10.5281/zenodo.25260075`](https://doi.org/10.5281/zenodo.25260075)

## License

MIT — see [LICENSE](LICENSE).
