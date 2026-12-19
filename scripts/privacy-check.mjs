#!/usr/bin/env node
/**
 * 公开仓库隐私门禁：只检查会被 Git 纳入的文件，不读取部署环境凭证。
 * 发现疑似隐私数据时只报告规则与位置，不回显匹配值，避免日志二次泄露。
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function gitFiles() {
  const result = spawnSync('git', ['-C', ROOT, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
    encoding: 'buffer', timeout: 10_000,
  });
  if (result.status !== 0 || !result.stdout?.length) return null;
  return result.stdout.toString('utf8').split('\0').filter(Boolean);
}

function walk(directory, prefix = '') {
  const found = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) found.push(...walk(path.join(directory, entry.name), relative));
    else if (entry.isFile()) found.push(relative);
  }
  return found;
}

const files = gitFiles() ?? walk(ROOT);
const forbiddenPath = [
  ['dependency directory', /(^|\/)node_modules\//],
  ['private key file', /\.(pem|key|p12|pfx)$/i],
  ['binary/archive/log artifact', /\.(zip|png|jpe?g|webp|gif|log|db|sqlite|exe|dll)$/i],
  ['local environment file', /(^|\/)\.env(?:\..+)?$/],
];
const rules = [
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g],
  ['private key block', /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g],
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/g],
  ['API secret-shaped key', /\bsk-[A-Za-z0-9_-]{20,}\b/g],
  ['email address', /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g],
  ['home directory path', /(?:\/Users\/|\/home\/)[A-Za-z0-9._-]+\//g],
  ['AppID-like literal', /\bwx[0-9a-fA-F]{16}\b/g],
];
const violations = [];

for (const relative of files) {
  const normalized = relative.split(path.sep).join('/');
  for (const [rule, pattern] of forbiddenPath) {
    if (pattern.test(normalized)) violations.push({ file: normalized, line: 0, rule });
  }
  let text;
  try { text = readFileSync(path.join(ROOT, relative), 'utf8'); } catch { continue; }
  const lines = text.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    for (const [rule, pattern] of rules) {
      pattern.lastIndex = 0;
      if (pattern.test(line)) violations.push({ file: normalized, line: index + 1, rule });
    }
    for (const match of line.matchAll(/[A-Za-z]:\\+[^'"`<>\r\n;,|]+/g)) {
      // 仅作为正则/示例文字出现的盘符不算；真实文档里出现任何本机盘符绝对路径都拦截。
      if (match[0].length > 4) violations.push({ file: normalized, line: index + 1, rule: 'machine-specific drive path' });
    }
  }
}

if (!files.length) {
  console.error('PRIVACY CHECK FAILED: 没有可扫描的文件。');
  process.exit(1);
}
if (violations.length) {
  console.error(`PRIVACY CHECK FAILED: ${violations.length} 个疑似问题（值已隐藏）`);
  for (const item of violations) console.error(`- ${item.file}:${item.line} [${item.rule}]`);
  process.exit(1);
}
console.log(`PRIVACY CHECK PASSED: ${files.length} 个文件，未发现本机路径、凭证、真实 AppID 或运行产物。`);
