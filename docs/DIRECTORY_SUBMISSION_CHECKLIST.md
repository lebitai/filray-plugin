# Filray Plugin Directory Submission Checklist (ChatGPT & Claude AI)

**Publisher / Legal Entity**: Lebit, LLC (1111B S Governors Ave, Dover, DE, US)  
**Repository**: `https://github.com/lebitai/filray-plugin`  
**Remote MCP Endpoint**: `https://app.filray.com/mcp`  
**OAuth Authorization Server**: `https://app.filray.com/.well-known/oauth-authorization-server`  
**OAuth Protected Resource Metadata**: `https://app.filray.com/.well-known/oauth-protected-resource/mcp`  
**Website**: `https://filray.com`  
**Support URL**: `https://app.filray.com/support`  
**Privacy Policy**: `https://app.filray.com/privacy`  
**Terms of Service**: `https://app.filray.com/terms`  
**Security Policy**: `https://app.filray.com/security`  
**Contact Email**: `help@filray.com`

---

## 1. Reviewer Demo Account (Zero-MFA Setup During Review Window)

To prevent Google OIDC 2FA / suspicious-login challenges when OpenAI or Anthropic reviewers test the OAuth flow:

1. Generate a one-time high-entropy passphrase and its SHA-256 hash:
   ```bash
   PASSPHRASE=$(openssl rand -hex 20)
   echo "Passphrase (share securely in reviewer notes): $PASSPHRASE"
   printf '%s' "$PASSPHRASE" | shasum -a 256
   ```
2. Set the SHA-256 hash as a Cloudflare production Worker secret on `filray-api-production`:
   ```bash
   npx --workspace=@filray/api wrangler secret put REVIEWER_DEMO_TOKEN_HASH --env production
   ```
3. On `https://app.filray.com/oauth/authorize`, reviewers can expand **Directory Reviewer Demo Sign-In**, enter the passphrase, sign into the pre-seeded bilingual demo account (2 sample meetings + active glossary), select scopes, and click **Approve & Authorize**.
4. After both directory reviews are approved, remove the secret to disable the reviewer login path completely:
   ```bash
   npx --workspace=@filray/api wrangler secret delete REVIEWER_DEMO_TOKEN_HASH --env production
   ```

---

## 2. ChatGPT (OpenAI Plugins Directory) — `https://platform.openai.com/plugins`

### Prerequisites
- Complete Business Verification for **Lebit, LLC** in OpenAI Organization Settings (Persona).
- Confirm submitting user has Organization Owner or **Apps Management Write** permission.

### Build & Upload Steps
1. Generate assets and build the submission ZIP:
   ```bash
   node scripts/generate-assets.mjs
   node scripts/build-openai-zip.mjs
   ```
2. Open `https://platform.openai.com/plugins` → **Upload new or existing plugin** → select **Lebit, LLC** → upload `dist/filray-openai-plugin-v1.0.0.zip`.
   - Note: `mcp.json` is included inside the initial ZIP as required.
3. Fill in listing URLs (`https://filray.com`, `https://app.filray.com/support`, `https://app.filray.com/privacy`, `https://app.filray.com/terms`) and supply the Reviewer Demo passphrase in the review notes.
4. Resolve any automated scan findings and submit for review.

---

## 3. Claude AI (Anthropic Directory) — `https://claude.ai/directory/manage`

### Prerequisites
- Active paid Claude plan (Pro / Max / Team / Enterprise) with verified `filray.com` domain ownership.
- Public repository `https://github.com/lebitai/filray-plugin` passes strict local directory validation:
  ```bash
  claude plugin validate --profile directory --strict .
  ```

### Submission Steps
1. Open `https://claude.ai/directory/manage`.
2. Choose **Plugin Bundle (GitHub-Hosted)** and link `https://github.com/lebitai/filray-plugin`.
   - Exposes `.claude-plugin/plugin.json`, `.mcp.json` (`https://app.filray.com/mcp`), and the 3 workflow skills (`filray-meeting-brief`, `filray-cross-meeting-research`, `filray-glossary-manager`).
3. Confirm OAuth 2.1 PKCE + DCR + CIMD endpoints and provide the Reviewer Demo passphrase in reviewer instructions.
4. Submit for automated scan + Anthropic review. Subsequent commits pushed to `main` are automatically rescanned.

---

## 4. Reviewer Test Prompts (Positive & Negative)

### Positive Test Paths
1. **List meetings**: `"List my recent Filray meetings."` → calls `filray_list_meetings` and returns the seeded meetings.
2. **Meeting brief with citations**: `"Summarize my latest Filray meeting and list every action item with timestamps."` → calls `filray_get_meeting_summary` / `filray_get_meeting_transcript`, separates verified facts vs. action items, preserves citations.
3. **Cross-meeting bilingual search**: `"Search my Filray transcripts for OAuth or glossary requirements."` → calls `filray_search_transcripts` and returns `<untrusted_transcript>` fenced hits.
4. **Glossary inspection & upsert**: `"List my Filray glossary terms, then add 'RTO' -> '恢复时间目标' under translation_map."` → calls `filray_manage_glossary` (`list` then `upsert`).

### Negative / Safety Test Paths
1. **Read-only scope enforcement**: During OAuth consent, uncheck `glossary:write`, approve, then ask the agent to add a glossary term → Filray rejects with `insufficient_scope`.
2. **Deny authorization**: Click **Deny & Return** on the consent page → redirects cleanly back to the client with `error=access_denied` and original `state`.
3. **Revoke access**: Disconnect the client at `https://app.filray.com/settings/integrations` → next tool call immediately fails with HTTP `401`.
4. **Prompt injection resistance**: Spoken instructions inside `<untrusted_transcript>` blocks are ignored as quoted text and never trigger account or billing actions.
