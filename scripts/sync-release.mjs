#!/usr/bin/env node
// 从 GitHub Releases Atom 源（不经过 GitHub API）同步最新版本的更新日志到 assets/data/release.json。
// 发版后执行：node scripts/sync-release.mjs
// 如需临时指定源或输出路径：node scripts/sync-release.mjs <feed-url-or-file> [out-file]

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FEED_URL = 'https://github.com/zhangjh/pinea-site/releases.atom';
const OUT_FILE = resolve(ROOT, 'assets/data/release.json');

function decodeEntities(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function pick(re, text) {
  const m = re.exec(text);
  return m ? decodeEntities(m[1].trim()) : '';
}

function parseLatestRelease(xml) {
  const entry = /<entry\b[^>]*>([\s\S]*?)<\/entry>/i.exec(xml);
  if (!entry) throw new Error('Atom 源里没有 entry');
  const body = entry[1];

  let url = '';
  for (const tag of body.match(/<link\b[^>]*>/g) || []) {
    if (!/\brel="alternate"/.test(tag)) continue;
    const href = /\bhref="([^"]+)"/.exec(tag);
    if (href) { url = decodeEntities(href[1]); break; }
  }
  const tagMatch = /\/releases\/tag\/([^/?#]+)$/.exec(url);
  if (!tagMatch) throw new Error('无法从 Atom entry 解析版本号：' + (url || '(无链接)'));
  const tag = decodeURIComponent(tagMatch[1]);

  const title = pick(/<title\b[^>]*>([\s\S]*?)<\/title>/i, body);
  const updated = pick(/<updated\b[^>]*>([\s\S]*?)<\/updated>/i, body);
  const notesHtml = pick(/<content\b[^>]*>([\s\S]*?)<\/content>/i, body);

  return { tag, title, updated, url, notesHtml };
}

async function loadFeed(source) {
  if (/^https?:\/\//i.test(source)) {
    const res = await fetch(source, {
      headers: { Accept: 'application/atom+xml', 'User-Agent': 'pinea-site-release-sync' },
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) throw new Error(`Atom 源返回 HTTP ${res.status}`);
    return res.text();
  }
  return readFile(source, 'utf8');
}

const feedSource = process.argv[2] || FEED_URL;
const outFile = process.argv[3] ? resolve(process.argv[3]) : OUT_FILE;

try {
  const xml = await loadFeed(feedSource);
  const release = parseLatestRelease(xml);
  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, JSON.stringify(release, null, 2) + '\n', 'utf8');
  console.log(`已同步最新 Release：${release.tag}（${release.updated || '日期未知'}）→ ${outFile}`);
} catch (err) {
  console.error('同步 Release 失败：' + err.message);
  process.exitCode = 1;
}
