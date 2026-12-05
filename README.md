# Filray Plugin for ChatGPT, Claude AI & MCP Clients

Official open-standard plugin package for **[Filray](https://filray.com)** (operated by **Lebit, LLC**). Connect your recorded Google Meet, Microsoft Teams Web, and Zoom Web bilingual meeting transcripts, traceable summaries, hybrid search, and custom glossaries directly inside **ChatGPT**, **Claude AI** (Claude.ai, Claude Desktop, Claude Code, Cowork), **Google Antigravity**, **Cursor**, and **VS Code**.

## What This Plugin Connects To

- **Remote MCP Server**: `https://app.filray.com/mcp` (Streamable HTTP, JSON-RPC 2.0)
- **Authentication**: OAuth 2.1 + PKCE (`S256`) with RFC 9728 Protected Resource Metadata, RFC 8414 Authorization Server Metadata, RFC 7591 Dynamic Client Registration (DCR), and Client Identifier Metadata Documents (CIMD)
- **Fine-Grained Consent & Revocation**: Select or uncheck scopes (such as `glossary:write`) at `https://app.filray.com/oauth/authorize` and revoke any connected agent in one click at `https://app.filray.com/settings/integrations`

## Included Capabilities

### MCP Tools (5)
| Tool | Access | Description |
|---|---|---|
| `filray_list_meetings` | Read-only | List recorded meetings (filterable by title `q` or `platform`: `google_meet`, `teams_web`, `zoom_web`) |
| `filray_search_transcripts` | Read-only | Hybrid lexical (FTS5) + semantic (Vectorize) search across bilingual transcripts |
| `filray_get_meeting_transcript` | Read-only | Paginated bilingual segments with speaker attribution, timestamps, `sourceRevision`, and `sourceHash` |
| `filray_get_meeting_summary` | Read-only | Traceable meeting summary and cited transcript revisions |
| `filray_manage_glossary` | Controlled write (`glossary:write`) | List or upsert custom ASR hotwords, bilingual translation mappings, and project context |

### MCP Resources & Prompts
- **Resources**: `filray://meetings/{meeting_id}/summary`, `filray://meetings/{meeting_id}/transcript`, `filray://glossaries/active`
- **Prompts**: `filray_meeting_brief`, `filray_action_items_followup`, `filray_cross_meeting_audit`

### Bundled Agent Skills (`skills/`)
- `filray-meeting-brief` — Generate verified executive briefs, action trackers, and follow-up emails
- `filray-cross-meeting-research` — Audit how decisions, numbers, and commitments evolved across meetings
- `filray-glossary-manager` — Maintain custom bilingual terminology for higher real-time transcription and translation accuracy

## Installation

### Claude AI / Claude Code
- **Claude.ai & Claude Desktop**: Install from the Claude Directory or add Custom Connector URL `https://app.filray.com/mcp`.
- **Claude Code (one-step marketplace install)**:
  ```text
  /plugin install filray --marketplace lebitai/filray-plugin
  ```
- **Claude Code CLI (Remote MCP only)**:
  ```bash
  claude mcp add --transport http filray https://app.filray.com/mcp
  ```

### ChatGPT
- Install **Filray** from the ChatGPT Apps / Plugins directory, or add custom MCP connector `https://app.filray.com/mcp` under **Settings → Connectors**.

### Build OpenAI Submission ZIP & Validate Locally
```bash
node scripts/generate-assets.mjs
node scripts/build-openai-zip.mjs
claude plugin validate --profile directory --strict .
```

## Security & Privacy

- All transcript content returned to AI models is wrapped in `<untrusted_transcript>...</untrusted_transcript>` blocks to mitigate indirect prompt injection.
- Billing, checkout, account deletion, and session management are never exposed via MCP.
- Privacy Policy: https://app.filray.com/privacy
- Terms of Service: https://app.filray.com/terms
- Security Overview: https://app.filray.com/security
- Help & Support: https://app.filray.com/support (`help@filray.com`)
