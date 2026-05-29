## Why

Listing large datasets (roles, permissions, events, booth sessions, and photos) in a single request can cause high server memory usage, slow query speeds, and excessive network transport overhead. Implementing pagination standardizes response structures and optimizes database execution using limit/offset slicing.

## What Changes

- Add request query parameter schema validation for `page` and `limit` to all collection list endpoints.
- Update Drizzle queries in the services layer to fetch sliced data using Drizzle's `.limit()` and `.offset()` constraints.
- Query total record counts to return pagination metadata to the client.
- Wrap all collection responses in a standardized response envelope containing pagination metadata.

## Capabilities

### New Capabilities
<!-- None, this modifies existing capabilities to add pagination -->

### Modified Capabilities
- `rbac`: Enhance roles, permissions, and role-permission list responses to support pagination.
- `event-management`: Enhance event listings, user event listings, and event-user mappings to support pagination.
- `booth-session`: Enhance booth sessions list endpoints to support pagination.
- `photo-management`: Enhance photo listings for booth sessions to support pagination.

## Impact

- **Services**: `RbacService`, `EventService`, `BoothSessionService`, and `PhotoService` will execute double database queries (count query + paginated slice query).
- **Routes**: Elysia route handlers will validate `page` and `limit` query parameters and return the wrapped envelope structure.
- **Swagger Documentation**: Swagger schemas will reflect the new query parameters and paginated JSON response model.
