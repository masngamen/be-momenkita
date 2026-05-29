## Context

The photobooth backend exposes several listing endpoints (events, booth sessions, photos, roles, and permissions) that currently query the database and return the full dataset. This design introduces offset-based pagination to limit response sizes, reduce database loading, and standardized payload envelopes.

## Goals / Non-Goals

**Goals:**
- Implement pagination request query validation schemas using Elysia's type system.
- Standardize the JSON response envelope for paginated list payloads.
- Update Drizzle ORM service methods to query paginated slices and return the total count.
- Update existing Swagger tags to document pagination parameters.

**Non-Goals:**
- Paginating the user's sidebar menus endpoint (`GET /api/menus/my`), as the full tree is required.
- Implementing cursor-based pagination (offset-based limit/offset pagination is sufficient for admin panels and dashboard listings).

## Decisions

### 1. Offset Pagination over Cursor-Based Pagination
- **Decision**: Use standard `limit` and `offset` constraints for pagination.
- **Rationale**: Offset-based pagination allows users to jump directly to page numbers and supports displaying total page counts, which is the primary UI requirement for the administrative panels. Cursor-based pagination is harder to implement for tables where custom sorting is allowed on multiple columns.
- **Alternative**: Cursor-based keyset pagination (better for infinite scroll feeds, but harder to implement jump-to-page logic).

### 2. Standard Query Parameter Validation Schema
- **Decision**: Create a helper schema in `src/utils/pagination.ts` using Elysia's `t.Object`:
  ```typescript
  export const paginationQuery = t.Object({
    page: t.Optional(t.Numeric({ default: 1, minimum: 1 })),
    limit: t.Optional(t.Numeric({ default: 10, minimum: 1, maximum: 100 })),
  });
  ```
- **Rationale**: Simplifies controller validation schemas, enforces a maximum limit of 100 to prevent denial-of-service query payloads, and automatically parses strings to numbers.

### 3. Database Count Query Fallback
- **Decision**: Perform a separate count query alongside the sliced select query inside services:
  ```typescript
  const offset = (page - 1) * limit;
  const data = await db.select().from(table).limit(limit).offset(offset);
  const [countResult] = await db.select({ count: sql<number>`count(*)` }).from(table);
  ```
- **Rationale**: Running two queries is highly readable, easily supported by Drizzle, and does not require complex SQL window functions which can be slow and hard to compile cleanly in Drizzle.

## Risks / Trade-offs

- **[Risk]** Deep page offsets (e.g., page 1000) can become slow in SQL databases.
- **[Mitigation]** The dataset for each event (photos, sessions) is typically limited in size (thousands of rows max), making offset queries highly performant. Furthermore, maximum page limits are capped at 100.
