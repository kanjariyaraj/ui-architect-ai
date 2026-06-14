"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.RecommendationResult = exports.RecommendationStack = exports.Resource = exports.RecommendationEngine = void 0;
const fs = __importStar(require("fs"));
const core_1 = require("@ui-architect/core");
Object.defineProperty(exports, "Resource", { enumerable: true, get: function () { return core_1.Resource; } });
Object.defineProperty(exports, "RecommendationStack", { enumerable: true, get: function () { return core_1.RecommendationStack; } });
Object.defineProperty(exports, "RecommendationResult", { enumerable: true, get: function () { return core_1.RecommendationResult; } });
class RecommendationEngine {
    resources = [];
    constructor(dbDataOrPath) {
        if (typeof dbDataOrPath === 'string') {
            try {
                if (fs.existsSync(dbDataOrPath)) {
                    const rawData = fs.readFileSync(dbDataOrPath, 'utf8');
                    this.resources = JSON.parse(rawData);
                    core_1.logger.info(`Loaded ${this.resources.length} resources from path: ${dbDataOrPath}`);
                }
                else {
                    core_1.logger.warn(`Database path not found: ${dbDataOrPath}. Working with empty database.`);
                }
            }
            catch (error) {
                core_1.logger.error(`Error reading database from path ${dbDataOrPath}:`, error);
            }
        }
        else if (Array.isArray(dbDataOrPath)) {
            this.resources = dbDataOrPath;
            core_1.logger.info(`Loaded ${this.resources.length} resources directly from array.`);
        }
    }
    /**
     * Generates recommendation stacks based on query input
     */
    generateRecommendations(prompt) {
        const normalizedPrompt = prompt.toLowerCase();
        // Parse frameworks
        const frameworks = ['react', 'next.js', 'vue', 'nuxt', 'tailwind', 'html', 'svelte', 'flutter', 'react native', 'ios', 'android'];
        const activeFrameworks = frameworks.filter(fw => normalizedPrompt.includes(fw));
        // Parse visual styles
        const styles = ['premium', 'minimal', 'dark mode', 'animated', 'clean', 'glassmorphism', 'bento grid', '3d', 'illustration'];
        const activeStyles = styles.filter(style => normalizedPrompt.includes(style));
        // Parse use cases
        const useCases = ['saas', 'dashboard', 'landing page', 'portfolio', 'e-commerce', 'admin', 'chat', 'mobile', 'website'];
        const activeUseCases = useCases.filter(uc => normalizedPrompt.includes(uc));
        // Score and rank
        const scoredResources = this.resources.map(res => {
            const scoreDetails = this.scoreResource(res, normalizedPrompt, activeFrameworks, activeStyles, activeUseCases);
            return {
                resource: res,
                score: scoreDetails.totalScore
            };
        });
        const getTopForCategories = (categoryKeywords, limit = 3) => {
            return scoredResources
                .filter(item => {
                const catLower = item.resource.category.toLowerCase();
                return categoryKeywords.some(kw => catLower.includes(kw));
            })
                .sort((a, b) => b.score - a.score)
                .slice(0, limit)
                .map(item => ({
                category: item.resource.category,
                name: item.resource.name,
                url: item.resource.website,
                description: item.resource.description,
                score: Math.round(item.score * 10) / 10
            }));
        };
        return {
            components: getTopForCategories(['component', 'ui kit', 'web ui frameworks']),
            libraries: getTopForCategories(['library', 'development', 'performance & seo']),
            icons: getTopForCategories(['icon']),
            typography: getTopForCategories(['typography', 'fonts']),
            colors: getTopForCategories(['color', 'gradient']),
            animations: getTopForCategories(['animation', 'motion']),
            inspirations: getTopForCategories(['inspiration', 'galleries', 'resource hubs', 'education'])
        };
    }
    scoreResource(res, prompt, activeFrameworks, activeStyles, activeUseCases) {
        const nameLower = res.name.toLowerCase();
        const descLower = res.description.toLowerCase();
        const catLower = res.category.toLowerCase();
        // Baseline quality
        let qualityScore = 75.0;
        if (descLower.includes('accessible') || descLower.includes('wcag'))
            qualityScore += 10;
        if (descLower.includes('performant') || descLower.includes('fast') || descLower.includes('lightweight'))
            qualityScore += 10;
        if (descLower.includes('responsive') || descLower.includes('mobile'))
            qualityScore += 5;
        qualityScore = Math.min(qualityScore, 100);
        // Baseline popularity
        let popularityScore = 60.0;
        if (descLower.includes('popular') || descLower.includes('world\'s largest') || descLower.includes('standard'))
            popularityScore += 15;
        if (descLower.includes('industry-standard') || nameLower.includes('tailwind') || nameLower.includes('shadcn'))
            popularityScore += 20;
        popularityScore = Math.min(popularityScore, 100);
        // Match score
        let matchScore = 0.0;
        for (const fw of activeFrameworks) {
            if (nameLower.includes(fw) || descLower.includes(fw) || catLower.includes(fw)) {
                matchScore += 10.0;
            }
        }
        for (const style of activeStyles) {
            if (descLower.includes(style) || nameLower.includes(style)) {
                matchScore += 8.0;
            }
        }
        for (const uc of activeUseCases) {
            if (descLower.includes(uc) || nameLower.includes(uc)) {
                matchScore += 8.0;
            }
        }
        const words = prompt.split(/\s+/);
        for (const word of words) {
            if (word.length > 3) {
                if (nameLower.includes(word))
                    matchScore += 5.0;
                if (descLower.includes(word))
                    matchScore += 2.0;
            }
        }
        const totalScore = (0.5 * matchScore) + (0.3 * qualityScore) + (0.2 * popularityScore);
        return {
            totalScore,
            qualityScore,
            popularityScore,
            matchScore
        };
    }
}
exports.RecommendationEngine = RecommendationEngine;
//# sourceMappingURL=index.js.map