export interface Resource {
  name: string;
  website: string;
  description: string;
  category: string;
}

export interface ScoreBreakdown {
  intent: number;
  quality: number;
  popularity: number;
  accessibility: number;
}

export interface RecommendationResult {
  category: string;
  name: string;
  url: string;
  description: string;
  score: number;
  /** 0-100 heuristic confidence in this recommendation. */
  confidence?: number;
  /** Human-readable signals that contributed to the score. */
  reasons?: string[];
  /** Normalized component scores (0-100) for explainability. */
  breakdown?: ScoreBreakdown;
}

export interface RecommendationStack {
  components: RecommendationResult[];
  libraries: RecommendationResult[];
  icons: RecommendationResult[];
  typography: RecommendationResult[];
  colors: RecommendationResult[];
  animations: RecommendationResult[];
  mobileUI: RecommendationResult[];
  inspirations: RecommendationResult[];
}

export type DeveloperLevel = 'beginner' | 'intermediate' | 'advanced';

export interface AgentInput {
  prompt: string;
  frameworks: string[];
  styles: string[];
  useCases: string[];
  resources: Resource[];
  developerLevel?: DeveloperLevel;
}

export interface AgentOutput {
  agentName: string;
  results: RecommendationResult[];
}

export interface Agent {
  name: string;
  execute(input: AgentInput): AgentOutput;
}

export const logger = {
  info: (message: string, ...args: any[]) => {
    console.error(`[INFO] ${message}`, ...args);
  },
  error: (message: string, ...args: any[]) => {
    console.error(`[ERROR] ${message}`, ...args);
  },
  warn: (message: string, ...args: any[]) => {
    console.error(`[WARN] ${message}`, ...args);
  }
};
