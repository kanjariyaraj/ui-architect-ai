import chalk from 'chalk';
import { RecommendationEngine } from '@ui-architect/recommendation-engine';
import { RecommendationStack, logger } from '@ui-architect/core';
import * as path from 'path';

export interface DesignReviewInput {
  type: 'screenshot' | 'url';
  value: string;
}

export interface VisionAnalysis {
  overallScore: number;
  accessibilityScore: number;
  visualQualityScore: number;
  issues: string[];
  suggestions: string[];
}

/**
 * A pluggable vision backend. The engine never pretends to see an image on its
 * own: without a registered provider it returns an explicit "unavailable"
 * result instead of fabricated scores.
 */
export interface VisionProvider {
  name: string;
  analyze(input: DesignReviewInput): Promise<VisionAnalysis>;
}

export interface DesignReviewResult {
  analysisType: 'vision' | 'unavailable';
  overallScore: number | null;
  accessibilityScore: number | null;
  visualQualityScore: number | null;
  issues: string[];
  suggestions: string[];
  note: string;
  recommendations: RecommendationStack;
}

const ACCESSIBILITY_CHECKLIST = [
  'Provide a visible focus indicator for every interactive element.',
  'Ensure text meets WCAG 2.2 AA contrast (4.5:1 for body text).',
  'Add accessible names (aria-label or visible text) to icon-only controls.',
  'Use a logical heading hierarchy (a single h1, then h2/h3).',
  'Respect prefers-reduced-motion for non-essential animation.',
  'Verify the layout at 320px width and with 200% zoom.',
];

export class DesignReviewEngine {
  private recommendationEngine: RecommendationEngine;
  private provider?: VisionProvider;

  constructor(options: { dbPath?: string } = {}) {
    const rootDir = path.resolve(__dirname, '../../..');
    const dbPath = options.dbPath || process.env.UI_ARCHITECT_DB_PATH || path.join(rootDir, 'data/knowledge-base.json');
    this.recommendationEngine = new RecommendationEngine(dbPath);
  }

  public registerVisionProvider(provider: VisionProvider): void {
    this.provider = provider;
  }

  public async analyze(input: DesignReviewInput): Promise<DesignReviewResult> {
    if (!input || typeof input.value !== 'string' || input.value.trim() === '') {
      throw new Error('A non-empty value is required for design review.');
    }
    if (input.type !== 'url' && input.type !== 'screenshot') {
      throw new Error('Design review type must be "url" or "screenshot".');
    }

    const recommendations = this.recommendationEngine.generateRecommendations(
      'accessible, responsive, well-documented design system with strong typography and contrast'
    );

    if (!this.provider) {
      logger.warn(
        '[DesignReview] No vision provider configured. Returning an explicit unavailable result.'
      );
      return {
        analysisType: 'unavailable',
        overallScore: null,
        accessibilityScore: null,
        visualQualityScore: null,
        issues: [],
        suggestions: ACCESSIBILITY_CHECKLIST,
        note:
          'Visual analysis is not available because no vision provider is configured. ' +
          'Register one via DesignReviewEngine.registerVisionProvider() or use the accessibility checklist below. ' +
          'No visual scores are reported to avoid fabricated results.',
        recommendations,
      };
    }

    const analysis = await this.provider.analyze(input);
    return {
      analysisType: 'vision',
      overallScore: analysis.overallScore,
      accessibilityScore: analysis.accessibilityScore,
      visualQualityScore: analysis.visualQualityScore,
      issues: analysis.issues,
      suggestions: analysis.suggestions,
      note: `Visual analysis performed by provider "${this.provider.name}".`,
      recommendations,
    };
  }
}

if (typeof require !== 'undefined' && require.main === module) {
  const engine = new DesignReviewEngine();
  const target = process.argv[2] || 'https://example.com';
  engine
    .analyze({ type: 'url', value: target })
    .then((result) => {
      console.log(chalk.green.bold('\n--- Design Review Report ---'));
      console.log(`Analysis type: ${result.analysisType}`);
      if (result.overallScore !== null) {
        console.log(`Overall Score: ${chalk.bold(result.overallScore)}/100`);
        console.log(`Accessibility: ${result.accessibilityScore}/100`);
        console.log(`Visual Quality: ${result.visualQualityScore}/100`);
      }
      console.log(chalk.yellow.bold('\nIssues Found:'));
      if (result.issues.length === 0) console.log(' - None reported.');
      result.issues.forEach((i) => console.log(` - ${i}`));
      console.log(chalk.cyan.bold('\nSuggestions:'));
      result.suggestions.forEach((s) => console.log(` - ${s}`));
      console.log(chalk.gray(`\n${result.note}`));
      console.log(chalk.magenta.bold('\nRecommended Improvements (Components):'));
      result.recommendations.components
        .slice(0, 2)
        .forEach((c) => console.log(` - ${c.name} (${c.url})`));
    })
    .catch(console.error);
}
