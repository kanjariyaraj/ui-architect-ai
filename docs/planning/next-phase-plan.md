# Next Phase Plan: UI Architect AI

## Phase 13: Production Hardening & Semantic Intelligence

### Goal:
Transition from a high-fidelity prototype to a production-ready design intelligence platform by implementing real-world integrations and semantic search.

### Tasks:

#### 1. Database & Persistence (High Priority)
- [ ] Migrate all JSON data to PostgreSQL via Prisma.
- [ ] Update `RecommendationEngine` to query the database instead of reading JSON.
- [ ] Implement a `Seed` system to populate the database from the current JSON and `finaldesign.txt`.

#### 2. Vector Search Integration (High Priority)
- [ ] Setup **Qdrant** using Docker.
- [ ] Implement an `EmbeddingService` in `@ui-architect/core` (using OpenAI or local models).
- [ ] Add a "Vector Sync" step to the Research Agent to update embeddings for new resources.
- [ ] Refactor `BaseAgent` to use semantic similarity as a primary scoring factor.

#### 3. Real-world Research Agent
- [ ] Replace `simulateInternetResearch()` with a real scraper using **Firecrawl** or **Playwright**.
- [ ] Implement a robust deduplication logic using both URL and Semantic Similarity.

#### 4. Vision AI for Design Review
- [ ] Integrate **Gemini 1.5 Flash/Pro** or **GPT-4o Vision** into `DesignReviewEngine`.
- [ ] Update the Dashboard and MCP tool to support real image uploads/URLs.

#### 5. Developer Experience (DX)
- [ ] Enhance the VS Code extension to support "Apply Template" functionality.
- [ ] Add `uia chat` to the CLI for interactive design consultation.

#### 6. CI/CD & Production Readiness
- [ ] Setup GitHub Actions for full monorepo testing and linting.
- [ ] Generate `docker-compose.yml` for the entire stack (Postgres, Qdrant, Dashboard, MCP).
