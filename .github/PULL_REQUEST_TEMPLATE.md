## Summary
<!-- Briefly describe what this PR changes. -->

## Security & Directory Compliance Checklist
- [ ] Contains **zero** secrets, OAuth tokens, passphrases, API keys, or private meeting data.
- [ ] All MCP server URLs remain pinned to `https://app.filray.com/mcp`.
- [ ] `node scripts/security-check.mjs` and `node scripts/build-openai-zip.mjs` pass cleanly.
- [ ] `claude plugin validate --profile directory --strict .` passes with zero warnings or errors.
