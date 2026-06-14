# Database Design Document: Design Intelligence Database

This document details the architectural choices, normalization strategies, performance indexes, and scalability decisions behind the database design for **UI Architect AI**.

---

## 1. Relational Architecture & Normalization

The database is built using a **hybrid extending table architecture**. It separates general resource metadata from sub-type attributes using **one-to-one (1:1)** relationship extensions linked to a core `Resource` table.

### Normalization Evaluation (3NF compliance)
*   **First Normal Form (1NF):** Every table contains single-valued, atomic attributes. Arrays such as `frameworks` or `hexCodes` are represented as collections of strings, native to PostgreSQL array types. Primary keys uniquely identify every record.
*   **Second Normal Form (2NF):** All non-prime attributes are fully functionally dependent on the primary key. For instance, in the `Component` table, the component attributes like `isResponsive` depend directly on the primary key `id` (which uniquely corresponds to a specific `Resource`).
*   **Third Normal Form (3NF):** There are no transitive dependencies. Attributes like `categoryId` in the `Resource` table reference a primary key in the `Category` table, ensuring that category descriptions and names are not stored transitively within `Resource` records.

### Why the Extending Relaion Architecture?
Alternative models (such as Single Table Inheritance) would result in a massive `Resource` table with over 40 columns, most of which are `NULL` for any single entry (e.g., `fontType` is null for color palettes, `hexCodes` is null for typography).
By using the **Extending Relation** model:
1.  **Storage Efficiency:** PostgreSQL avoids allocating null bitmaps or space for unused fields.
2.  **Strict Type Constraints:** The Prisma model enforces schema consistency at the ORM layer.
3.  **Fast Polymorphic Queries:** Fetching basic catalog cards requires querying *only* the `Resource` and `Category` tables. Fetching detailed pages performs a fast primary-key join to the extension table.

---

## 2. Performance & Scalability Strategy

To scale from thousands to millions of catalog queries, the schema incorporates index placement and query routing optimizations:

### Indexing Strategies
We place indexes on highly-queried columns to ensure quick sorting and lookup times:
*   `Resource(name)`: Accelerates name searching and exact-match checks.
*   `Resource(url)`: Used for verifying duplicates when scraping new web resources.
*   `Resource(score)`: Optimizes rankings (sorting cards by quality score).
*   `Resource(popularity)`: Optimizes popularity-based search rankings.

### Scalability Details
1.  **Write Path Isolation:** Scaling data ingestion (scraping/classification agents) will write directly to the primary database instance.
2.  **Read Replicas:** The frontend UI can read directly from read replicas since resource recommendations are read-heavy rather than write-heavy.
3.  **Query Caching:** Recommendations can be cached at the API layer (e.g., Redis) using `resourceId` as the key.

---

## 3. Future MCP (Model Context Protocol) Compatibility

To ensure AI agents can dynamically query this database via MCP:
*   **Standardized Relationships:** The relations map cleanly to standardized JSON objects.
*   **Flexible Metadata Fields:** If new attributes are discovered by the agents (e.g., specific accessibility WCAG level variables), they can be added to the database extensions without breaking core queries.
*   **Tag-Based Semantic Graphing:** The many-to-many relationship `ResourceTags` allows building a rich tag network for semantic similarity clustering.
