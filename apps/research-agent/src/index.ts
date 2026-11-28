import * as fs from 'fs';
import * as path from 'path';
import { Resource, logger } from '@ui-architect/core';

interface DuplicateReport {
  resource: Resource;
  reason: string;
}

export class ResearchAgent {
  private existingResources: Resource[] = [];
  private internetDiscoveries: Resource[] = [];
  
  private newResources: Resource[] = [];
  private duplicates: DuplicateReport[] = [];

  constructor(
    private dbPath: string,
    private finalDesignPath: string,
    private outputDir: string
  ) {
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  public async run() {
    logger.info("Starting Research Agent...");
    
    // 1. Read Database
    this.readDatabase();
    
    // 2. Read finaldesign.txt (Simulate reading internal knowledge)
    this.parseInternalKnowledge();

    // 3. Internet Research (Simulated)
    await this.simulateInternetResearch();

    // 4. Compare & Remove Duplicates
    this.processAndDeduplicate();

    // 5. Generate Reports
    this.generateReports();
    
    logger.info("Research Agent finished successfully.");
  }

  private readDatabase() {
    if (fs.existsSync(this.dbPath)) {
      const data = fs.readFileSync(this.dbPath, 'utf8');
      this.existingResources = JSON.parse(data);
      logger.info(`Loaded ${this.existingResources.length} existing resources from database.`);
    } else {
      logger.warn(`Database not found at ${this.dbPath}`);
    }
  }

  private parseInternalKnowledge() {
    if (fs.existsSync(this.finalDesignPath)) {
      // In a full implementation, we'd parse finaldesign.txt and extract resources.
      // For now, we assume unified_knowledge.json already contains everything from it.
      logger.info(`Read finaldesign.txt from ${this.finalDesignPath}`);
    }
  }

  private async simulateInternetResearch() {
    logger.info("Simulating Internet Research (scraping 21st.dev, Magic UI, etc.)...");
    // Simulated new discoveries
    this.internetDiscoveries = [
      {
        name: "Shadcn UI", // Duplicate
        website: "https://ui.shadcn.com/",
        description: "Beautifully designed components.",
        category: "UI Component Libraries (React & Next.js)"
      },
      {
        name: "HyperUI 2026", // New
        website: "https://hyperui.dev/2026",
        description: "New components for Tailwind CSS in 2026.",
        category: "UI Component Libraries (Tailwind CSS)"
      },
      {
        name: "Next-Gen Motion", // New
        website: "https://nextgenmotion.dev",
        description: "Physics-based animation engine for Next.js.",
        category: "Animation & Motion Libraries"
      }
    ];
  }

  private processAndDeduplicate() {
    const existingUrls = new Set(this.existingResources.map(r => r.website.toLowerCase().trim()));
    const existingNames = new Set(this.existingResources.map(r => r.name.toLowerCase().trim()));

    for (const item of this.internetDiscoveries) {
      const url = item.website.toLowerCase().trim();
      const name = item.name.toLowerCase().trim();

      if (existingUrls.has(url)) {
        this.duplicates.push({ resource: item, reason: "Duplicate URL" });
      } else if (existingNames.has(name)) {
        this.duplicates.push({ resource: item, reason: "Duplicate Name" });
      } else {
        this.newResources.push(item);
        // Add to existing for subsequent checks
        existingUrls.add(url);
        existingNames.add(name);
      }
    }

    logger.info(`Found ${this.newResources.length} new resources, ${this.duplicates.length} duplicates.`);
  }

  private generateReports() {
    // 1. research-report.md
    const researchReport = `# Research Report\n\n## Summary\n- Existing Resources: ${this.existingResources.length}\n- Internet Discoveries: ${this.internetDiscoveries.length}\n- New Resources Added: ${this.newResources.length}\n- Duplicates Ignored: ${this.duplicates.length}\n`;
    fs.writeFileSync(path.join(this.outputDir, 'research-report.md'), researchReport);

    // 2. new-resources.md
    let newResMd = `# New Resources\n\n`;
    this.newResources.forEach(r => {
      newResMd += `### ${r.name}\n- **URL:** ${r.website}\n- **Category:** ${r.category}\n- **Description:** ${r.description}\n\n`;
    });
    fs.writeFileSync(path.join(this.outputDir, 'new-resources.md'), newResMd);

    // 3. duplicate-report.md
    let dupMd = `# Duplicate Report\n\n`;
    this.duplicates.forEach(d => {
      dupMd += `### ${d.resource.name}\n- **Reason:** ${d.reason}\n- **URL:** ${d.resource.website}\n\n`;
    });
    fs.writeFileSync(path.join(this.outputDir, 'duplicate-report.md'), dupMd);

    // 4. gap-analysis.md
    const allResources = [...this.existingResources, ...this.newResources];
    const categoryCount: Record<string, number> = {};
    allResources.forEach(r => {
      categoryCount[r.category] = (categoryCount[r.category] || 0) + 1;
    });

    let gapMd = `# Gap Analysis\n\n## Category Coverage\n`;
    Object.entries(categoryCount).forEach(([cat, count]) => {
      gapMd += `- **${cat}:** ${count} resources\n`;
    });
    
    gapMd += `\n## Missing Areas\n`;
    const requiredCategories = ['Mobile UI', 'AI Design', '3D & WebGL', 'Animation'];
    requiredCategories.forEach(req => {
      const found = Object.keys(categoryCount).some(k => k.includes(req));
      if (!found) {
        gapMd += `- ⚠️ **${req}** is underrepresented.\n`;
      }
    });

    fs.writeFileSync(path.join(this.outputDir, 'gap-analysis.md'), gapMd);
    logger.info(`Generated 4 markdown reports in ${this.outputDir}`);
  }
}

// If run directly
if (typeof require !== 'undefined' && require.main === module) {
  const rootDir = path.resolve(__dirname, '../../..');
  const dbPath = path.join(rootDir, 'data/knowledge-base.json');
  const finalDesignPath = path.join(rootDir, 'docs/finaldesign.txt');
  const outputDir = path.join(rootDir, 'apps/research-agent/reports');

  const agent = new ResearchAgent(dbPath, finalDesignPath, outputDir);
  agent.run().catch(console.error);
}
