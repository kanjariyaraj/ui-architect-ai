import * as fs from 'fs';
import { logger } from "@ui-architect/core";

export async function find_components(dbPath: string, args: any) {
  const query = (args?.query as string).toLowerCase();
  
  function getRawResources() {
    try {
      if (fs.existsSync(dbPath)) {
        const data = fs.readFileSync(dbPath, 'utf8');
        return JSON.parse(data);
      }
    } catch (err) {
      logger.error("Error reading JSON database:", err);
    }
    return [];
  }

  const allResources = getRawResources();
  const matches = allResources.filter((res: any) => 
    res.category.toLowerCase().includes('component') && 
    (res.name.toLowerCase().includes(query) || res.description.toLowerCase().includes(query))
  );
  
  return { content: [{ type: "text", text: JSON.stringify(matches, null, 2) }] };
}
