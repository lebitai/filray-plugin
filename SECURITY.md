# Security Policy

Filray is operated by **Lebit, LLC**.

## Reporting a Vulnerability

Please **do not** open a public GitHub Issue or Pull Request for security vulnerabilities, exposed tokens, or privacy concerns.

Instead, email **help@filray.com** with:
- A concise description of the issue and reproduction steps.
- The affected endpoint or plugin version (never include real OAuth tokens, passphrases, API keys, or private meeting transcripts).

We will acknowledge your report promptly and coordinate remediation.

## Repository Scope & Boundaries

- This public repository contains **only** open-standard plugin manifests, workflow skill instructions (`SKILL.md`), icons, and packaging scripts pointing to `https://app.filray.com/mcp`.
- No secrets, OAuth credentials, backend source code, or user data are ever stored in this repository.
- All authentication (OAuth 2.1 + PKCE), tenant isolation, scope enforcement, and rate limiting are enforced server-side on `https://app.filray.com`.
- Users can revoke any connected agent grant immediately at `https://app.filray.com/settings/integrations`.
