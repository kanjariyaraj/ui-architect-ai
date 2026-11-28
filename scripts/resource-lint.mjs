#!/usr/bin/env node
import {
  DATA_FILES,
  loadResources,
  loadTaxonomy,
  validateResource,
  findDuplicates,
  normalizeUrl,
  normalizeName,
  inventory,
} from './lib/resources.mjs';

const asJson = process.argv.includes('--json');
const taxonomy = loadTaxonomy();

let errorCount = 0;
let warningCount = 0;
const fileReports = [];
const allKeys = new Map();

for (const file of DATA_FILES) {
  const resources = loadResources(file);
  const errors = [];
  const warnings = [];

  resources.forEach((res, index) => {
    const result = validateResource(res, taxonomy);
    result.errors.forEach((e) => errors.push(`#${index} ${res?.name ?? '<unknown>'}: ${e}`));
    result.warnings.forEach((w) => warnings.push(`#${index} ${res?.name ?? '<unknown>'}: ${w}`));

    const key = normalizeUrl(res.website) || normalizeName(res.name);
    if (key) {
      if (!allKeys.has(key)) allKeys.set(key, []);
      allKeys.get(key).push(`${file}#${index}`);
    }
  });

  const { duplicateUrls, duplicateNames } = findDuplicates(resources);
  duplicateUrls.forEach(([url, indexes]) => {
    errors.push(`duplicate URL ${url} at indexes ${indexes.join(', ')}`);
  });
  duplicateNames.forEach(([name, indexes]) => {
    warnings.push(`duplicate name "${name}" at indexes ${indexes.join(', ')}`);
  });

  errorCount += errors.length;
  warningCount += warnings.length;
  fileReports.push({
    file,
    count: resources.length,
    inventory: inventory(resources, taxonomy),
    errors,
    warnings,
  });
}

// Cross-file duplicates are expected between knowledge-base and the legacy
// internal_resources file; report them as informational rather than errors.
const crossFile = [...allKeys.entries()].filter(([, locations]) => {
  const files = new Set(locations.map((l) => l.split('#')[0]));
  return files.size > 1;
});

if (asJson) {
  console.log(JSON.stringify({ errorCount, warningCount, fileReports, crossFileDuplicates: crossFile.length }, null, 2));
} else {
  for (const report of fileReports) {
    console.log(`\n=== ${report.file} (${report.count} resources)`);
    console.log(
      `  canonical categories: ${report.inventory.canonicalCategories}, raw categories: ${report.inventory.rawCategories}, invalid URLs: ${report.inventory.invalidUrls}`
    );
    if (report.errors.length) {
      console.log(`  ERRORS (${report.errors.length}):`);
      report.errors.slice(0, 25).forEach((e) => console.log(`    - ${e}`));
      if (report.errors.length > 25) console.log(`    ... ${report.errors.length - 25} more`);
    }
    if (report.warnings.length) {
      console.log(`  warnings (${report.warnings.length}):`);
      report.warnings.slice(0, 10).forEach((w) => console.log(`    - ${w}`));
      if (report.warnings.length > 10) console.log(`    ... ${report.warnings.length - 10} more`);
    }
    if (!report.errors.length) console.log('  OK: no structural errors.');
  }
  console.log(`\nCross-file duplicate entries: ${crossFile.length} (informational)`);
  console.log(`\nSummary: ${errorCount} error(s), ${warningCount} warning(s).`);
}

process.exit(errorCount > 0 ? 1 : 0);
