import { describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { recommend_design } from '../apps/mcp-server/src/tools/recommend_design';
import { find_components } from '../apps/mcp-server/src/tools/find_components';
import { get_latest_audit } from '../apps/mcp-server/src/tools/get_latest_audit';

const emptyStack = {
  components: [],
  libraries: [],
  icons: [],
  typography: [],
  colors: [],
  animations: [],
  mobileUI: [],
  inspirations: [],
};

function stubEngine() {
  return { generateRecommendations: vi.fn(() => emptyStack) } as any;
}

describe('recommend_design input validation', () => {
  it('rejects a missing prompt', async () => {
    await expect(recommend_design(stubEngine(), {})).rejects.toThrow(/Missing or invalid/);
  });

  it('rejects an empty or whitespace prompt', async () => {
    await expect(recommend_design(stubEngine(), { prompt: '   ' })).rejects.toThrow(/Missing or invalid/);
  });

  it('rejects an invalid developer level', async () => {
    await expect(
      recommend_design(stubEngine(), { prompt: 'saas dashboard', developerLevel: 'expert' })
    ).rejects.toThrow(/developerLevel/);
  });

  it('returns JSON content for a valid prompt', async () => {
    const engine = stubEngine();
    const result = await recommend_design(engine, { prompt: 'saas dashboard', developerLevel: 'advanced' });
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed).toEqual(emptyStack);
    expect(engine.generateRecommendations).toHaveBeenCalledWith('saas dashboard', 'advanced');
  });
});

describe('find_components input validation', () => {
  function writeDb(resources: unknown[]) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uia-mcp-'));
    const file = path.join(dir, 'db.json');
    fs.writeFileSync(file, JSON.stringify(resources));
    return file;
  }

  it('rejects a missing query', async () => {
    await expect(find_components('/nonexistent.json', {})).rejects.toThrow(/Missing or invalid/);
  });

  it('filters component categories and tolerates malformed entries', async () => {
    const file = writeDb([
      { name: 'Shadcn UI', website: 'https://ui.shadcn.com', description: 'components', category: 'UI Component Libraries' },
      { name: 'Figma', website: 'https://figma.com', description: 'design tool', category: 'Prototyping & Wireframing' },
      { name: 'Broken' },
    ]);
    const result = await find_components(file, { query: 'shadcn' });
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].name).toBe('Shadcn UI');
  });
});

describe('get_latest_audit', () => {
  it('always returns text content', async () => {
    const result = await get_latest_audit();
    expect(result.content[0].type).toBe('text');
    expect(typeof result.content[0].text).toBe('string');
    expect(result.content[0].text.length).toBeGreaterThan(0);
  });
});
