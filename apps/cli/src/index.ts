#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import path from 'path';
import * as fs from 'fs';
import { RecommendationEngine } from '@ui-architect/recommendation-engine';
import { RecommendationStack, Resource } from '@ui-architect/core';

const program = new Command();

// Resolve database path
const dbPath = process.env.UI_ARCHITECT_DB_PATH || path.resolve(__dirname, '../../../data/knowledge-base.json');

// Initialize Engine
let engine: RecommendationEngine;
try {
  engine = new RecommendationEngine(dbPath);
} catch (error) {
  console.error(chalk.red('Error: Could not initialize recommendation engine. Check database path.'));
  process.exit(1);
}

function makeSpinner(text: string) {
  if (!process.stdout.isTTY) return null;
  return ora(text).start();
}

function printJson(value: unknown) {
  console.log(JSON.stringify(value, null, 2));
}

program
  .name('uia')
  .description('UI Architect AI CLI - Design Intelligence in your terminal')
  .version('1.0.0');

program
  .command('recommend <prompt...>')
  .description('Get design recommendations based on a prompt')
  .option('-l, --level <level>', 'Developer experience level: beginner, intermediate, advanced', 'intermediate')
  .option('--json', 'Print machine-readable JSON', false)
  .action(async (promptParts: string[], options) => {
    const prompt = promptParts.join(' ');
    const levels = ['beginner', 'intermediate', 'advanced'];
    if (!levels.includes(options.level)) {
      console.error(chalk.red(`Invalid level "${options.level}". Use one of: ${levels.join(', ')}.`));
      process.exitCode = 1;
      return;
    }

    const spinner = makeSpinner(`Analyzing design patterns for: "${prompt}"...`);

    try {
      const results = engine.generateRecommendations(prompt, options.level);
      spinner?.succeed('Analysis complete!');
      if (options.json) {
        printJson(results);
      } else {
        displayResults(results);
      }
    } catch (error) {
      spinner?.fail('Failed to generate recommendations.');
      console.error(chalk.red(error instanceof Error ? error.message : String(error)));
      process.exitCode = 1;
    }
  });

program
  .command('search <query...>')
  .description('Search for specific design resources')
  .option('--json', 'Print machine-readable JSON', false)
  .action((queryParts: string[], options) => {
    const query = queryParts.join(' ');
    const spinner = makeSpinner(`Searching for: "${query}"...`);

    try {
      const results = engine.generateRecommendations(query);
      spinner?.succeed('Search complete!');
      if (options.json) {
        printJson(results);
      } else {
        displayResults(results);
      }
    } catch (error) {
      spinner?.fail('Search failed.');
      console.error(chalk.red(error instanceof Error ? error.message : String(error)));
      process.exitCode = 1;
    }
  });

program
  .command('find <category> <query...>')
  .description('Find resources in a specific category (components, animations, icons, etc.)')
  .option('--json', 'Print machine-readable JSON', false)
  .action((category: string, queryParts: string[], options) => {
    const query = queryParts.join(' ');
    const spinner = makeSpinner(`Finding ${category} matching: "${query}"...`);

    try {
      const results = engine.generateRecommendations(`${category} ${query}`);
      spinner?.succeed('Found matching resources:');
      if (options.json) {
        printJson(results);
      } else {
        displayResults(results, category);
      }
    } catch (error) {
      spinner?.fail('Find failed.');
      console.error(chalk.red(error instanceof Error ? error.message : String(error)));
      process.exitCode = 1;
    }
  });

program
  .command('resources [query...]')
  .description('Browse and filter the curated resource knowledge base')
  .option('-c, --category <category>', 'Filter by category (substring match)')
  .option('-n, --limit <n>', 'Maximum number of results', '20')
  .option('--json', 'Print machine-readable JSON', false)
  .action((queryParts: string[], options) => {
    try {
      if (!fs.existsSync(dbPath)) {
        throw new Error(`Knowledge base not found at ${dbPath}`);
      }
      const resources: Resource[] = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
      const query = queryParts.join(' ').toLowerCase();
      const category = (options.category || '').toLowerCase();
      const limit = Math.max(1, Number(options.limit) || 20);

      const matches = resources
        .filter((res) => {
          if (category && !res.category.toLowerCase().includes(category)) return false;
          if (!query) return true;
          const hay = `${res.name} ${res.description} ${res.category}`.toLowerCase();
          return hay.includes(query);
        })
        .slice(0, limit);

      if (options.json) {
        printJson(matches);
        return;
      }
      if (matches.length === 0) {
        console.log(chalk.yellow('No resources matched.'));
        return;
      }
      console.log(chalk.bold(`\n${matches.length} resource(s):\n`));
      matches.forEach((res) => {
        console.log(`${chalk.bold(res.name)}  ${chalk.gray(`[${res.category}]`)}`);
        console.log(`  ${res.description}`);
        console.log(`  ${chalk.blue.underline(res.website)}\n`);
      });
    } catch (error) {
      console.error(chalk.red(error instanceof Error ? error.message : String(error)));
      process.exitCode = 1;
    }
  });

program
  .command('analyze [target]')
  .description('Explain how to run a design review (requires a configured vision provider)')
  .action((target?: string) => {
    console.log(chalk.yellow('Design review is not run from the CLI yet.'));
    console.log(
      'The design-review engine returns an explicit "unavailable" result unless a vision provider is registered.'
    );
    if (target) console.log(chalk.gray(`Requested target: ${target}`));
    console.log(chalk.gray('See docs/guides/tools.md for integration details.'));
  });

program
  .command('prompt <type>')
  .description('Generate a starter AI prompt for a design task')
  .action((type: string) => {
    console.log(chalk.blue('Generating prompt for: ') + chalk.bold(type));
    console.log(chalk.gray('--------------------------------------------------'));
    console.log(
      `Create a modern, high-conversion ${type} using Tailwind CSS, Framer Motion, and Lucide icons. ` +
        'Focus on accessibility (WCAG AA), responsive layout, and a consistent 8px spacing system.'
    );
    console.log(chalk.gray('--------------------------------------------------'));
  });

function displayResults(results: RecommendationStack, filterCategory?: string) {
  const categories = [
    { key: 'components', label: 'Components', color: chalk.cyan },
    { key: 'libraries', label: 'Libraries', color: chalk.blue },
    { key: 'animations', label: 'Animations', color: chalk.yellow },
    { key: 'icons', label: 'Icons', color: chalk.green },
    { key: 'typography', label: 'Typography', color: chalk.magenta },
    { key: 'colors', label: 'Colors', color: chalk.blue },
    { key: 'mobileUI', label: 'Mobile UI', color: chalk.red },
    { key: 'inspirations', label: 'Inspiration', color: chalk.white },
  ];

  categories.forEach((cat) => {
    if (filterCategory && !cat.label.toLowerCase().includes(filterCategory.toLowerCase())) {
      return;
    }

    const items = results[cat.key as keyof RecommendationStack];
    if (items && items.length > 0) {
      console.log('\n' + cat.color.bold(cat.label));
      items.slice(0, 3).forEach((item) => {
        console.log(`  - ${chalk.bold(item.name)}  ${chalk.gray(`(score ${item.score})`)}`);
        console.log(`    ${chalk.gray(item.description.substring(0, 80) + '...')}`);
        console.log(`    ${chalk.blue.underline(item.url)}`);
      });
    }
  });
  console.log('\n');
}

program.parse(process.argv);
