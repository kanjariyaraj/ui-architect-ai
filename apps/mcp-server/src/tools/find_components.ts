import * as fs from 'fs';
import { logger } from "@ui-architect/core";

export async function find_components(dbPath: string, args: any) {
  const query = typeof args?.query === 'string' ? args.query.trim().toLowerCase() : '';
  if (!query) {
    throw new Error('Missing or invalid "query" argument: a non-empty string is required.');
  }

  function getRawResources(): any[] {
    try {
      if (fs.existsSync(dbPath)) {
        const data = fs.readFileSync(dbPath, 'utf8');
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch (err) {
      logger.error("Error reading JSON database:", err);
    }
    return [];
  }

  const allResources = getRawResources();
  const matches = allResources.filter((res: any) => {
    if (!res || typeof res.name !== 'string' || typeof res.category !== 'string') return false;
    const description = typeof res.description === 'string' ? res.description : '';
    return (
      res.category.toLowerCase().includes('component') &&
      (res.name.toLowerCase().includes(query) || description.toLowerCase().includes(query))
    );
  });

  return { content: [{ type: "text", text: JSON.stringify(matches, null, 2) }] };
}
