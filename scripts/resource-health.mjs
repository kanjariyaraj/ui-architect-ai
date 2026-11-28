#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, DATA_FILES, loadResources, uniqueByUrl, normalizeUrl } from './lib/resources.mjs';

function argValue(name, fallback) {
  const idx = process.argv.indexOf(name);
  if (idx === -1) return fallback;
  return process.argv[idx + 1] ?? fallback;
}

const asJson = process.argv.includes('--json');
const all = process.argv.includes('--all');
const failOnBroken = process.argv.includes('--fail-on-broken');
const limit = all ? Infinity : Number(argValue('--limit', '50'));
const concurrency = Math.max(1, Number(argValue('--concurrency', '6')));
const timeoutMs = Math.max(1000, Number(argValue('--timeout', '10000')));
const file = argValue('--file', 'data/knowledge-base.json');

if (!DATA_FILES.includes(file)) {
  console.error(`Refusing unknown data file: ${file}`);
  process.exit(2);
}

const resources = uniqueByUrl(loadResources(file)).slice(0, limit);

async function check(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let response = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'user-agent': 'ui-architect-ai-health-check/1.0' },
    });
    if (response.status === 403 || response.status === 405 || response.status === 501) {
      response = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: { 'user-agent': 'ui-architect-ai-health-check/1.0' },
      });
      await response.body?.cancel();
    }
    return {
      ok: response.status >= 200 && response.status < 400,
      status: response.status,
      finalUrl: response.url,
    };
  } catch (error) {
    return { ok: false, status: 0, finalUrl: url, error: error instanceof Error ? error.message : String(error) };
  } finally {
    clearTimeout(timer);
  }
}

const results = new Array(resources.length);
let cursor = 0;

async function worker() {
  while (cursor < resources.length) {
    const index = cursor++;
    const res = resources[index];
    const url = normalizeUrl(res.website) || res.website;
    const outcome = await check(url);
    results[index] = { name: res.name, url, category: res.category, ...outcome };
    const mark = outcome.ok ? 'ok ' : 'ERR';
    console.log(`[${mark}] ${outcome.status || '---'} ${res.name}`);
  }
}

await Promise.all(Array.from({ length: Math.min(concurrency, resources.length) }, worker));

const broken = results.filter((r) => !r.ok);
const redirected = results.filter((r) => r.ok && normalizeUrl(r.finalUrl) && normalizeUrl(r.finalUrl) !== normalizeUrl(r.url));
const summary = {
  checked: results.length,
  ok: results.length - broken.length,
  broken: broken.length,
  redirected: redirected.length,
  generatedAt: new Date().toISOString(),
  file,
};

const lines = [];
lines.push('# Resource Health Report');
lines.push('');
lines.push(`Generated: ${summary.generatedAt}`);
lines.push('');
lines.push(`Source: \`${file}\``);
lines.push('');
lines.push(`- Checked: ${summary.checked}`);
lines.push(`- OK: ${summary.ok}`);
lines.push(`- Broken/unreachable: ${summary.broken}`);
lines.push(`- Redirected (final URL differs): ${summary.redirected}`);
lines.push('');
lines.push('> A failure here can be a temporary network issue, bot protection, or a genuinely dead link. Re-check before removing a resource.');
lines.push('');
if (broken.length) {
  lines.push('## Broken or unreachable');
  lines.push('');
  lines.push('| Resource | URL | Status | Detail |');
  lines.push('| --- | --- | ---: | --- |');
  for (const r of broken) {
    lines.push(`| ${r.name} | ${r.url} | ${r.status || '---'} | ${r.error || ''} |`);
  }
  lines.push('');
}
if (redirected.length) {
  lines.push('## Redirects');
  lines.push('');
  lines.push('| Resource | Requested | Final |');
  lines.push('| --- | --- | --- |');
  for (const r of redirected) {
    lines.push(`| ${r.name} | ${r.url} | ${r.finalUrl} |`);
  }
  lines.push('');
}

if (asJson) {
  console.log(JSON.stringify({ summary, results }, null, 2));
} else {
  const outFile = path.join(ROOT, 'reports/resource-health.md');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, lines.join('\n'));
  console.log(`\nWrote ${path.relative(ROOT, outFile)}`);
  console.log(`Checked ${summary.checked}: ${summary.ok} ok, ${summary.broken} broken, ${summary.redirected} redirected.`);
}

if (failOnBroken && broken.length > 0) process.exit(1);
