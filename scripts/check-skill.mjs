#!/usr/bin/env node
/** 零依赖校验本技能的结构、元数据与相对引用，不联网。 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const fail = (message) => failures.push(message);

function walkMarkdown(directory) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...walkMarkdown(target));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(target);
  }
  return files;
}

const skillPath = path.join(ROOT, 'SKILL.md');
if (!existsSync(skillPath)) {
  console.error('SKILL CHECK FAILED: 缺少 SKILL.md');
  process.exit(1);
}
const skill = readFileSync(skillPath, 'utf8');
const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(skill);
if (!frontmatter) {
  fail('SKILL.md 缺少 YAML frontmatter');
} else {
  const fields = {};
  for (const line of frontmatter[1].split(/\r?\n/)) {
    const match = /^([a-z][a-z0-9-]*):\s*(.*)$/.exec(line);
    if (!match) {
      if (line.trim()) fail(`frontmatter 存在无法解析的行：${line.slice(0, 40)}`);
      continue;
    }
    fields[match[1]] = match[2].trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fields.name ?? '')) fail('frontmatter.name 必须是小写连字符技能名');
  if (fields.name !== 'wechat-mini-release') fail(`frontmatter.name 应为 wechat-mini-release，实际为 ${fields.name}`);
  if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(fields.version ?? '')) fail('frontmatter.version 不是 semver');
  for (const keyword of ['小程序', '小游戏', '上架']) {
    if (!(fields.description ?? '').includes(keyword)) fail(`frontmatter.description 缺少关键词：${keyword}`);
  }
  if ((fields.description ?? '').length < 30) fail('frontmatter.description 过短，无法可靠触发技能');
  if ((fields.description ?? '').length > 1024) fail('frontmatter.description 超过 1024 字符');
}

for (const reference of ['mini-program.md', 'mini-game.md', 'review-and-release.md', 'tooling.md', 'official-sources.md']) {
  if (!existsSync(path.join(ROOT, 'references', reference))) fail(`缺少 references/${reference}`);
}
if (!/小程序/.test(skill) || !/小游戏/.test(skill)) fail('SKILL.md 必须同时覆盖小程序与小游戏');
if (!/上传开发版本/.test(skill) || !/提交审核/.test(skill) || !/发布/.test(skill)) fail('SKILL.md 缺少核心阶段');

let relativeLinks = 0;
for (const file of walkMarkdown(ROOT)) {
  const body = readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '');
  for (const match of body.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const target = match[1].trim().replace(/^<|>$/g, '');
    if (/^(?:https?:|mailto:|#)/i.test(target)) continue;
    const pathPart = decodeURIComponent(target.split('#')[0]);
    if (!pathPart) continue;
    const resolved = path.resolve(path.dirname(file), pathPart);
    const relativeToRoot = path.relative(ROOT, resolved);
    if (relativeToRoot.startsWith('..') || path.isAbsolute(relativeToRoot)) {
      fail(`${path.relative(ROOT, file)} 引用了仓库外路径：${target}`);
    } else if (!existsSync(resolved)) {
      fail(`${path.relative(ROOT, file)} 的相对链接不存在：${target}`);
    } else {
      relativeLinks += 1;
    }
  }
}

if (failures.length) {
  console.error(`SKILL CHECK FAILED: ${failures.length} 个问题`);
  for (const message of failures) console.error(`- ${message}`);
  process.exit(1);
}
console.log(`SKILL CHECK PASSED: frontmatter 有效，${relativeLinks} 个相对引用均可解析。`);
