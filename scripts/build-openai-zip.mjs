import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const STAGE = path.join(DIST, 'openai-stage');

function readJson(relPath) {
  const full = path.join(ROOT, relPath);
  return JSON.parse(fs.readFileSync(full, 'utf8'));
}

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`Validation failed: ${msg}`);
  }
}

// 1. Validate manifests & cross-platform parity
const claudePlugin = readJson('.claude-plugin/plugin.json');
const claudeMcp = readJson('.mcp.json');
const openaiPlugin = readJson('openai/plugin.json');
const openaiMcp = readJson('openai/mcp.json');

assert(claudePlugin.name === 'filray', 'Claude plugin name must be "filray"');
assert(openaiPlugin.name === claudePlugin.name, 'Plugin name mismatch between Claude and OpenAI');
assert(openaiPlugin.version === claudePlugin.version, 'Plugin version mismatch between Claude and OpenAI');
assert(claudePlugin.author?.name === 'Lebit, LLC', 'Claude author.name must be "Lebit, LLC"');
assert(openaiPlugin.author?.name === 'Lebit, LLC', 'OpenAI author.name must be "Lebit, LLC"');
assert(claudeMcp.mcpServers?.filray?.url === 'https://app.filray.com/mcp', 'Claude .mcp.json URL must be https://app.filray.com/mcp');
assert(openaiMcp.mcpServers?.filray?.url === 'https://app.filray.com/mcp', 'OpenAI mcp.json URL must be https://app.filray.com/mcp');

// 2. Validate every skill directory has valid YAML frontmatter & exact platform enums
const skillsDir = path.join(ROOT, 'skills');
const skillDirs = fs
  .readdirSync(skillsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

assert(skillDirs.length >= 3, 'Expected at least 3 skills');
for (const dir of skillDirs) {
  const skillPath = path.join(skillsDir, dir, 'SKILL.md');
  assert(fs.existsSync(skillPath), `Missing ${skillPath}`);
  const content = fs.readFileSync(skillPath, 'utf8');
  assert(content.startsWith('---\n'), `${dir}/SKILL.md must start with YAML frontmatter`);
  assert(content.includes(`name: ${dir}\n`), `${dir}/SKILL.md frontmatter name must match directory "${dir}"`);
  assert(/\ndescription:\s+\S+/.test(content), `${dir}/SKILL.md must declare a non-empty description`);
  assert(!content.includes('microsoft_teams'), `${dir}/SKILL.md must use "teams_web" instead of "microsoft_teams"`);
  assert(content.includes('<untrusted_transcript>'), `${dir}/SKILL.md must document <untrusted_transcript> safety`);
}

// 3. Validate brand assets exist
for (const icon of ['assets/icon-256.png', 'assets/icon-512.png']) {
  const iconPath = path.join(ROOT, icon);
  assert(fs.existsSync(iconPath), `Missing ${icon}; run node scripts/generate-assets.mjs first`);
  const stat = fs.statSync(iconPath);
  assert(stat.size > 100, `${icon} looks empty`);
}

// 4. Assemble OpenAI Plugins submission ZIP (root plugin.json + mcp.json + skills/ + assets/ + README + LICENSE)
fs.rmSync(STAGE, { recursive: true, force: true });
fs.mkdirSync(STAGE, { recursive: true });

fs.copyFileSync(path.join(ROOT, 'openai/plugin.json'), path.join(STAGE, 'plugin.json'));
fs.copyFileSync(path.join(ROOT, 'openai/mcp.json'), path.join(STAGE, 'mcp.json'));
fs.copyFileSync(path.join(ROOT, 'README.md'), path.join(STAGE, 'README.md'));
fs.copyFileSync(path.join(ROOT, 'LICENSE'), path.join(STAGE, 'LICENSE'));
fs.cpSync(path.join(ROOT, 'skills'), path.join(STAGE, 'skills'), { recursive: true });
fs.cpSync(path.join(ROOT, 'assets'), path.join(STAGE, 'assets'), { recursive: true });

const zipName = `filray-openai-plugin-v${openaiPlugin.version}.zip`;
const zipPath = path.join(DIST, zipName);
fs.rmSync(zipPath, { force: true });

execFileSync('zip', ['-r', '-q', zipPath, '.'], { cwd: STAGE });
fs.rmSync(STAGE, { recursive: true, force: true });

const zipStat = fs.statSync(zipPath);
console.log(
  JSON.stringify(
    {
      status: 'ok',
      version: openaiPlugin.version,
      skillsValidated: skillDirs,
      openaiZip: `dist/${zipName}`,
      zipBytes: zipStat.size
    },
    null,
    2
  )
);
