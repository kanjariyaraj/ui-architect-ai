import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ResearchAgent } from '../apps/research-agent/src/index';

const root = process.cwd();
const dbPath = path.join(root, 'data/knowledge-base.json');
const finalDesignPath = path.join(root, 'docs/finaldesign.txt');

describe('ResearchAgent', () => {
  it('writes real markdown (newlines) and detects duplicates', async () => {
    const outputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uia-research-'));
    const agent = new ResearchAgent(dbPath, finalDesignPath, outputDir);
    await agent.run();

    const report = fs.readFileSync(path.join(outputDir, 'research-report.md'), 'utf8');
    expect(report).toContain('\n');
    expect(report).not.toContain('\\n');
    expect(report).toMatch(/^# Research Report/m);

    const duplicates = fs.readFileSync(path.join(outputDir, 'duplicate-report.md'), 'utf8');
    expect(duplicates).toContain('Shadcn UI');

    const additions = fs.readFileSync(path.join(outputDir, 'new-resources.md'), 'utf8');
    expect(additions).toContain('HyperUI 2026');

    const gap = fs.readFileSync(path.join(outputDir, 'gap-analysis.md'), 'utf8');
    expect(gap).toContain('Category Coverage');
  });
});
