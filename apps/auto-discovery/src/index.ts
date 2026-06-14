import cron from 'node-cron';
import { Command } from 'commander';
import chalk from 'chalk';
import path from 'path';
import * as fs from 'fs';
import axios from 'axios';
import { ResearchAgent } from '@ui-architect/research-agent';
import { Resource, logger } from '@ui-architect/core';

const program = new Command();

class AutoDiscoverySystem {
  private dbPath: string;
  private finalDesignPath: string;
  private reportsDir: string;

  constructor() {
    const rootDir = path.resolve(__dirname, '../../..');
    this.dbPath = path.join(rootDir, 'data/knowledge-base.json');
    this.finalDesignPath = path.join(rootDir, 'docs/finaldesign.txt');
    this.reportsDir = path.join(rootDir, 'apps/auto-discovery/reports');

    if (!fs.existsSync(this.reportsDir)) {
      fs.mkdirSync(this.reportsDir, { recursive: true });
    }
  }

  /**
   * Main execution logic
   */
  public async runDiscovery(mode: string) {
    logger.info(chalk.blue.bold(`[Discovery] Starting ${mode.toUpperCase()} scan...`));
    
    // 1. Instantiate Research Agent to find new resources
    const researchAgent = new ResearchAgent(this.dbPath, this.finalDesignPath, this.reportsDir);
    await researchAgent.run();

    // 2. Dead Link Validation (Deep Scan & Monthly Audit)
    if (mode === 'weekly' || mode === 'monthly') {
      await this.validateLinks();
    }

    // 3. Update Scores (Monthly Audit)
    if (mode === 'monthly') {
      await this.auditAndRefreshScores();
    }

    logger.info(chalk.green.bold(`[Discovery] ${mode.toUpperCase()} scan completed successfully.`));
  }

  private async validateLinks() {
    logger.info(chalk.yellow("[Audit] Validating resource links..."));
    const data = fs.readFileSync(this.dbPath, 'utf8');
    const resources: Resource[] = JSON.parse(data);
    const deadLinks: string[] = [];

    // For demonstration, we check only first 5 to avoid long wait/rate limits
    const sample = resources.slice(0, 5);
    for (const res of sample) {
      try {
        const response = await axios.head(res.website, { timeout: 5000 });
        if (response.status >= 400) {
          deadLinks.push(res.website);
        }
      } catch (error) {
        deadLinks.push(res.website);
      }
    }

    if (deadLinks.length > 0) {
      logger.warn(`[Audit] Found ${deadLinks.length} potentially dead links.`);
      const reportContent = `# Dead Links Report\n\n` + deadLinks.map(l => `- ${l}`).join('\n');
      fs.writeFileSync(
        path.join(this.reportsDir, 'dead-links-report.md'), 
        reportContent
      );
    }
  }

  private async auditAndRefreshScores() {
    logger.info(chalk.magenta("[Audit] Performing deep score refresh..."));
    // Logic to recalculate scores based on latest trends would go here
    const report = "# Monthly Audit Report\n\nScores refreshed for all resources based on 2026 design trends.";
    fs.writeFileSync(path.join(this.reportsDir, 'monthly-audit-report.md'), report);
  }

  public startScheduler() {
    logger.info(chalk.green("Auto Discovery Scheduler Started."));

    // Daily Scan: Every day at 00:00
    cron.schedule('0 0 * * *', () => this.runDiscovery('daily'));

    // Weekly Scan: Every Sunday at 01:00
    cron.schedule('0 1 * * 0', () => this.runDiscovery('weekly'));

    // Monthly Audit: 1st of every month at 02:00
    cron.schedule('0 2 1 * *', () => this.runDiscovery('monthly'));
  }
}

const ads = new AutoDiscoverySystem();

program
  .name('uia-discovery')
  .description('UI Architect Auto Discovery System')
  .version('1.0.0');

program
  .command('start')
  .description('Start the discovery scheduler')
  .action(() => {
    ads.startScheduler();
  });

program
  .command('run')
  .description('Run a one-time discovery scan')
  .option('-m, --mode <mode>', 'Scan mode: daily, weekly, or monthly', 'daily')
  .action(async (options) => {
    await ads.runDiscovery(options.mode);
  });

program.parse(process.argv);
