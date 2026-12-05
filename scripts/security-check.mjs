import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const ALLOWED_HOSTS = new Set([
  'app.filray.com',
  'filray.com',
  'github.com'
]);

const SECRET_PATTERNS = [
  { name: 'OpenAI/Anthropic key', re: /\bsk-[A-Za-z0-9_-]{20,}\b/ },
  { name: 'GitHub token', re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/ },
  { name: 'Stripe webhook secret', re: /\bwhsec_[A-Za-z0-9]{16,}\b/ },
  { name: 'Filray MCP/client secret', re: /\bflr_(?:mcp_exp|mcp|cs)_[A-Za-z0-9._-]{12,}\b/ },
  { name: 'Private key block', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'Reviewer demo secret reference', re: /\bREVIEWER_DEMO_TOKEN/i },
  { name: 'Long hex credential', re: /(?<![0-9a-f])[0-9a-f]{40,}(?![0-9a-f])/i }
];

const IGNORE_DIRS = new Set(['.git', 'dist', 'node_modules']);
const BINARY_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.ico', '.zip']);

const errors = [];

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full));
    } else if (!BINARY_EXTS.has(path.extname(entry.name).toLowerCase())) {
      files.push(full);
    }
  }
  return files;
}

// 1. Scan all tracked text files for accidental secret / credential leaks
for (const file of walk(ROOT)) {
  const rel = path.relative(ROOT, file);
  if (rel === 'scripts/security-check.mjs') continue;
  const content = fs.readFileSync(file, 'utf8');
  for (const { name, re } of SECRET_PATTERNS) {
    if (re.test(content)) {
      errors.push(`[secret-scan] ${rel} matched forbidden pattern: ${name}`);
    }
  }
}

// 2. Enforce strict MCP server URL pinning and authorized publisher identity
for (const mcpRel of ['.mcp.json', 'openai/mcp.json']) {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, mcpRel), 'utf8'));
  const serverKeys = Object.keys(cfg.mcpServers ?? {});
  if (serverKeys.length !== 1 || serverKeys[0] !== 'filray') {
    errors.push(`[mcp-pin] ${mcpRel} must expose only the "filray" server`);
    continue;
  }
  const server = cfg.mcpServers.filray;
  if (server.type !== 'http' || server.url !== 'https://app.filray.com/mcp') {
    errors.push(`[mcp-pin] ${mcpRel} must pin type="http" and url="https://app.filray.com/mcp"`);
  }
  if (server.command || server.args || server.env) {
    errors.push(`[mcp-pin] ${mcpRel} must not define local shell command/args/env execution`);
  }
}

// 3. Enforce manifest URL allowlist and publisher lock
for (const manifestRel of ['.claude-plugin/plugin.json', 'openai/plugin.json']) {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, manifestRel), 'utf8'));
  if (m.author?.name !== 'Lebit, LLC' || m.author?.email !== 'help@filray.com') {
    errors.push(`[publisher-lock] ${manifestRel} author must remain Lebit, LLC <help@filray.com>`);
  }
  for (const field of ['homepage', 'repository', 'supportUrl', 'privacyPolicyUrl', 'termsOfServiceUrl']) {
    const val = m[field];
    if (!val) continue;
    let parsed;
    try {
      parsed = new URL(val);
    } catch {
      errors.push(`[url-allowlist] ${manifestRel}.${field} is not a valid URL`);
      continue;
    }
    if (parsed.protocol !== 'https:' || !ALLOWED_HOSTS.has(parsed.hostname)) {
      errors.push(`[url-allowlist] ${manifestRel}.${field} points to unauthorized host: ${val}`);
    }
    if (parsed.hostname === 'github.com' && !parsed.pathname.startsWith('/lebitai/filray-plugin')) {
      errors.push(`[url-allowlist] ${manifestRel}.${field} must point under github.com/lebitai/filray-plugin`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Security check failed (${errors.length} violation(s)):\n` + errors.map((e) => ` - ${e}`).join('\n'));
  process.exit(1);
}

console.log(JSON.stringify({ status: 'ok', checks: ['secret-scan', 'mcp-pin', 'publisher-lock', 'url-allowlist'] }, null, 2));
