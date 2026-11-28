#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT,
  canonicalCategory,
  loadResources,
  loadTaxonomy,
  normalizeName,
  normalizeUrl,
  validateResource,
} from './lib/resources.mjs';

function parseArgs(argv) {
  const args = { source: 'data/curated-additions.json', target: 'data/knowledge-base.json', write: false, allowUnknownCategory: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--write') args.write = true;
    else if (arg === '--allow-unknown-category') args.allowUnknownCategory = true;
    else if (arg === '--source') args.source = argv[++i];
    else if (arg === '--target') args.target = argv[++i];
    else if (arg === '--help' || arg === '-h') {
      console.log('Usage: node scripts/resource-merge.mjs [--source file] [--target file] [--write] [--allow-unknown-category]');
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(2);
    }
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const taxonomy = loadTaxonomy();
  const targetPath = path.resolve(ROOT, args.target);
  const sourcePath = path.resolve(ROOT, args.source);

  if (!fs.existsSync(sourcePath)) {
    console.error(`Source file not found: ${args.source}`);
    process.exit(1);
  }

  const target = loadResources(args.target);
  const incoming = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
  if (!Array.isArray(incoming)) {
    console.error(`${args.source} must contain a JSON array.`);
    process.exit(1);
  }

  const seenUrls = new Set(target.map((r) => normalizeUrl(r.website)).filter(Boolean));
  const seenNames = new Set(target.map((r) => normalizeName(r.name)));

  const accepted = [];
  const skipped = [];
  const errors = [];

  incoming.forEach((resource, index) => {
    const label = `${index + 1}. ${resource?.name || '<unnamed>'}`;
    const { errors: resourceErrors, warnings } = validateResource(resource, taxonomy);
    const canonical = canonicalCategory(resource?.category, taxonomy);

    if (resourceErrors.length > 0) {
      errors.push(`${label}: ${resourceErrors.join('; ')}`);
      return;
    }
    if (!canonical && !args.allowUnknownCategory) {
      errors.push(`${label}: category "${resource.category}" is not in the taxonomy (use --allow-unknown-category to override)`);
      return;
    }

    const url = normalizeUrl(resource.website);
    const name = normalizeName(resource.name);
    if (seenUrls.has(url) || seenNames.has(name)) {
      skipped.push(`${label}: duplicate`);
      return;
    }

    seenUrls.add(url);
    seenNames.add(name);
    accepted.push({ resource, warnings, canonical });
  });

  if (errors.length > 0) {
    console.error('Cannot merge, invalid entries:');
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }

  console.log(`Target: ${args.target} (${target.length} resources)`);
  console.log(`Source: ${args.source} (${incoming.length} resources)`);
  console.log(`Accepted: ${accepted.length}`);
  console.log(`Skipped duplicates: ${skipped.length}`);
  for (const item of skipped) console.log(`  - ${item}`);

  if (accepted.length === 0) {
    console.log('Nothing to merge.');
    return;
  }

  if (!args.write) {
    console.log('Dry run. Re-run with --write to update the target file.');
    return;
  }

  const merged = target.concat(accepted.map(({ resource }) => resource));
  fs.writeFileSync(targetPath, `${JSON.stringify(merged, null, 2)}\n`);
  console.log(`Wrote ${merged.length} resources to ${args.target}.`);
}

main();
