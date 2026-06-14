#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import path from 'path';
import * as fs from 'fs';
import { RecommendationEngine } from '@ui-architect/recommendation-engine';
import { RecommendationStack } from '@ui-architect/core';

const program = new Command();

// Resolve database path
const dbPath = path.resolve(__dirname, '../../../data/knowledge-base.json');

// Initialize Engine
let engine: RecommendationEngine;
try {
  engine = new RecommendationEngine(dbPath);
} catch (error) {
  console.error(chalk.red('Error: Could not initialize recommendation engine. Check database path.'));
  process.exit(1);
}

program
  .name('uia')
  .description('UI Architect AI CLI - Design Intelligence in your terminal')
  .version('1.0.0');

program
  .command('recommend <prompt...>')
  .description('Get design recommendations based on a prompt')
  .option('-l, --level <level>', 'Developer experience level: beginner, intermediate, advanced', 'intermediate')
  .action(async (promptParts: string[], options) => {
    const prompt = promptParts.join(' ');
    const spinner = ora(`Analyzing design patterns for: "${prompt}"...`).start();
    
    try {
      const results = engine.generateRecommendations(prompt, options.level);
      spinner.succeed('Analysis complete!');
      displayResults(results);
    } catch (error) {
      spinner.fail('Failed to generate recommendations.');
      console.error(chalk.red(error));
    }
  });

program
  .command('search <query...>')
  .description('Search for specific design resources')
  .action((queryParts: string[]) => {
    const query = queryParts.join(' ');
    const spinner = ora(`Searching for: "${query}"...`).start();
    
    try {
      const results = engine.generateRecommendations(query);
      spinner.succeed('Search complete!');
      displayResults(results);
    } catch (error) {
      spinner.fail('Search failed.');
      console.error(chalk.red(error));
    }
  });

program
  .command('find <category> <query...>')
  .description('Find resources in a specific category (hero, animations, icons, etc.)')
  .action((category: string, queryParts: string[]) => {
    const query = queryParts.join(' ');
    const spinner = ora(`Finding ${category} matching: "${query}"...`).start();
    
    try {
      const results = engine.generateRecommendations(`${category} ${query}`);
      spinner.succeed('Found matching resources:');
      displayResults(results, category);
    } catch (error) {
      spinner.fail('Find failed.');
      console.error(chalk.red(error));
    }
  });

program
  .command('analyze')
  .description('Analyze the current project for design improvements (Stub)')
  .action(() => {
    console.log(chalk.yellow('Analyze command is coming soon! This will scan your project files for design debt.'));
  });

program
  .command('prompt <type>')
  .description('Generate AI prompts for specific design tasks')
  .action((type: string) => {
    console.log(chalk.blue('Generating prompt for: ') + chalk.bold(type));
    console.log(chalk.gray('--------------------------------------------------'));
    console.log(`Create a modern, high-conversion ${type} using Tailwind CSS, Framer Motion, and Lucide icons. Focus on accessibility and responsive layout.`);
    console.log(chalk.gray('--------------------------------------------------'));
  });

function displayResults(results: RecommendationStack, filterCategory?: string) {
  const categories = [
    { key: 'components', label: 'Components', color: chalk.cyan },
    { key: 'animations', label: 'Animations', color: chalk.yellow },
    { key: 'icons', label: 'Icons', color: chalk.green },
    { key: 'typography', label: 'Typography', color: chalk.magenta },
    { key: 'colors', label: 'Colors', color: chalk.blue },
    { key: 'mobileUI', label: 'Mobile UI', color: chalk.red },
    { key: 'inspirations', label: 'Inspiration', color: chalk.white }
  ];

  categories.forEach(cat => {
    if (filterCategory && !cat.label.toLowerCase().includes(filterCategory.toLowerCase())) {
      return;
    }

    const items = (results as any)[cat.key];
    if (items && items.length > 0) {
      console.log('\n' + cat.color.bold(cat.label));
      items.slice(0, 3).forEach((item: any) => {
        console.log(`  - ${chalk.bold(item.name)}`);
        console.log(`    ${chalk.gray(item.description.substring(0, 80) + '...')}`);
        console.log(`    ${chalk.blue.underline(item.url)}`);
      });
    }
  });
  console.log('\n');
}

program.parse(process.argv);
