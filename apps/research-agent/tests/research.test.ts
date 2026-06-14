import { ResearchAgent } from '../src/index';
import * as path from 'path';
import * as fs from 'fs';

async function runTests() {
  console.log("--- Testing Research Agent ---");

  const rootDir = path.resolve(__dirname, '../../..');
  const dbPath = path.join(rootDir, 'data/knowledge-base.json');
  const finalDesignPath = path.join(rootDir, 'docs/finaldesign.txt');
  const outputDir = path.join(__dirname, '../test-reports');

  const agent = new ResearchAgent(dbPath, finalDesignPath, outputDir);
  
  await agent.run();

  let hasErrors = false;

  // 1. Verify Reports Generated
  const expectedFiles = ['research-report.md', 'new-resources.md', 'duplicate-report.md', 'gap-analysis.md'];
  
  for (const file of expectedFiles) {
    const filePath = path.join(outputDir, file);
    if (fs.existsSync(filePath)) {
      console.log(`✅ PASS: ${file} was generated.`);
    } else {
      console.error(`❌ FAIL: ${file} was NOT generated.`);
      hasErrors = true;
    }
  }

  // 2. Verify Deduplication
  const dupPath = path.join(outputDir, 'duplicate-report.md');
  if (fs.existsSync(dupPath)) {
    const content = fs.readFileSync(dupPath, 'utf8');
    if (content.includes('Shadcn UI')) {
      console.log(`✅ PASS: Deduplication successfully caught 'Shadcn UI'.`);
    } else {
      console.error(`❌ FAIL: Deduplication missed 'Shadcn UI'.`);
      hasErrors = true;
    }
  }

  // 3. Verify New Resources
  const newPath = path.join(outputDir, 'new-resources.md');
  if (fs.existsSync(newPath)) {
    const content = fs.readFileSync(newPath, 'utf8');
    if (content.includes('HyperUI 2026')) {
      console.log(`✅ PASS: New resources successfully added 'HyperUI 2026'.`);
    } else {
      console.error(`❌ FAIL: New resources missed 'HyperUI 2026'.`);
      hasErrors = true;
    }
  }

  if (hasErrors) {
    console.error("\\n❌ Test Suite Completed with Failures.");
    process.exit(1);
  } else {
    console.log("\\n🚀 Research Agent Tests Completed Successfully!");
    process.exit(0);
  }
}

runTests().catch(console.error);
