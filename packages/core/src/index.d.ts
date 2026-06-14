export interface Resource {
    name: string;
    website: string;
    description: string;
    category: string;
}
export interface RecommendationResult {
    category: string;
    name: string;
    url: string;
    description: string;
    score: number;
}
export interface RecommendationStack {
    components: RecommendationResult[];
    libraries: RecommendationResult[];
    icons: RecommendationResult[];
    typography: RecommendationResult[];
    colors: RecommendationResult[];
    animations: RecommendationResult[];
    inspirations: RecommendationResult[];
}
export declare const logger: {
    info: (message: string, ...args: any[]) => void;
    error: (message: string, ...args: any[]) => void;
    warn: (message: string, ...args: any[]) => void;
};
