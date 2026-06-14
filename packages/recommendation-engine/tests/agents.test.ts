import { DesignArchitectAgent } from '../src/agents/DesignArchitectAgent';
import { Resource } from '@ui-architect/core';
import * as path from 'path';
import * as fs from 'fs';

function runTests() {
  const dbPath = path.resolve(__dirname, '../../../data/knowledge-base.json');
  console.log(`Using database path: ${dbPath}`);
  
  let resources: Resource[] = [];
  try {
    if (fs.existsSync(dbPath)) {
      const rawData = fs.readFileSync(dbPath, 'utf8');
      resources = JSON.parse(rawData);
    } else {
      console.error(`Database file not found at ${dbPath}`);
      process.exit(1);
    }
  } catch (error) {
    console.error('Error loading database:', error);
    process.exit(1);
  }

  const orchestrator = new DesignArchitectAgent();
  
  // Test case 1: Premium SaaS Dashboard prompt
  const prompt1 = "Create premium SaaS dashboard with animations and Tailwind CSS";
  console.log(`\\nTesting Prompt: "${prompt1}"`);
  
  const recommendations = orchestrator.execute(prompt1, resources);
  
  // Assertions
  let hasErrors = false;
  
  const categoriesToCheck = [
    { key: 'components', label: 'Components' },
    { key: 'libraries', label: 'Libraries' },
    { key: 'icons', label: 'Icons' },
    { key: 'typography', label: 'Typography' },
    { key: 'colors', label: 'Colors' },
    { key: 'animations', label: 'Animations' },
    { key: 'inspirations', label: 'Inspirations' }
  ];
  
  for (const cat of categoriesToCheck) {
    const list = (recommendations as any)[cat.key];
    console.log(`\\n[Category: ${cat.label}] (Top ${list.length}):`);
    if (list.length === 0) {
      console.error(`❌ FAIL: No recommendations returned for ${cat.label}`);
      hasErrors = true;
    } else {
      list.forEach((item: any, index: number) => {
        console.log(`  ${index + 1}. ${item.name} (Score: ${item.score})`);
      });
    }
  }

  // Specific assertions
  console.log('\\n--- Specific Assertions ---');
  
  const componentNames = recommendations.components.map(c => c.name.toLowerCase());
  const hasTailwind = componentNames.some(name => name.includes('tailwind') || name.includes('shadcn') || name.includes('magic'));
  if (hasTailwind) {
    console.log("✅ PASS: Tailwind-based component libraries prioritized.");
  } else {
    console.warn("⚠️ WARNING: Component libraries did not prioritize tailwind as expected.");
  }

  const animationNames = recommendations.animations.map(a => a.name.toLowerCase());
  const hasAnimation = animationNames.length > 0;
  if (hasAnimation) {
    console.log("✅ PASS: Animations category populated.");
  } else {
    console.error("❌ FAIL: Animations category empty.");
    hasErrors = true;
  }

  // Stress Testing
  console.log('\\n--- Stress Testing ---');
  const iterations = 100;
  const start = Date.now();
  for (let i = 0; i < iterations; i++) {
    orchestrator.execute("Build a complex dashboard with React, Tailwind, Framer Motion and 3d elements", resources);
  }
  const end = Date.now();
  const duration = end - start;
  console.log(`Executed ${iterations} prompts in ${duration}ms`);
  
  if (duration > 5000) {
    console.error(`❌ FAIL: Stress test took too long (${duration}ms)`);
    hasErrors = true;
  } else {
    console.log(`✅ PASS: Stress test completed within acceptable timeframe (${duration}ms)`);
  }

  if (hasErrors) {
    console.error("\\n❌ Test Suite Completed with Failures.");
    process.exit(1);
  } else {
    console.log("\\n🚀 Multi-Agent Tests Completed Successfully!");
    process.exit(0);
  }
}

runTests();
