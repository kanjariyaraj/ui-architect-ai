# Technical Debt: UI Architect AI

## 1. JSON-to-Postgres Migration
The system currently maintains two "truths": `knowledge-base.json` and the Prisma schema. Most engines (Recommendation, Research) still prioritize the JSON file for simplicity. This creates a synchronization burden and limits query capabilities.

## 2. Simulated Intelligence
Key components like the `ResearchAgent` and `DesignReviewEngine` use `simulateInternetResearch()` and `simulateVisualAnalysis()` methods. While good for prototyping, this is significant technical debt that hides the complexity of real-world integration.

## 3. Hardcoded Paths
Several files use `path.resolve(__dirname, '../../../data/...')` which is fragile and can break if the directory structure changes or when deployed in a production bundle.

## 4. Dependency Management
Some packages have version mismatches or duplicate dependencies across the monorepo. A `syncpack` or similar tool should be used to ensure consistency.

## 5. Error Handling & Resilience
While basic error handling exists, the system lacks robust retry logic for external services (which will be needed once real scraping/AI APIs are added).

## 6. Testing Simulations
Tests likely pass because they are testing the simulations. Real integration tests with external APIs and databases are needed.

## 7. Performance of Recommendation Engine
The current engine loops through all resources in memory. As the knowledge base grows (e.g., to 10,000+ resources), this will become a bottleneck. Vector search is the long-term fix.
