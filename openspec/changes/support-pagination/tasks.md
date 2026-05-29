## 1. Reusable Utilities

- [x] 1.1 Create pagination query schema and response wrapper helper (`src/utils/pagination.ts`)

## 2. RBAC Pagination

- [x] 2.1 Update `RbacService` methods (`getRoles`, `getPermissions`, `getPermissionsByRoleId`) to query totals and return sliced lists
- [x] 2.2 Update RBAC controller routes (`GET /api/rbac/roles`, `GET /api/rbac/permissions`, `GET /api/rbac/roles/:id/permissions`) to accept pagination query parameters and return paginated envelopes

## 3. Event Management Pagination

- [x] 3.1 Update `EventService` methods (`getEventsForUser`, `getEventUsers`) to query totals and return sliced lists
- [x] 3.2 Update Event controller routes (`GET /api/events`, `GET /api/events/my`, `GET /api/events/:id/users`) to accept pagination query parameters and return paginated envelopes

## 4. Booth Session Pagination

- [x] 4.1 Update `BoothSessionService` method (`getSessionsForEvent`) to query totals and return sliced lists
- [x] 4.2 Update Event controller route (`GET /api/events/:id/booth-sessions`) to accept pagination query parameters and return paginated envelopes

## 5. Photo Management & Public Access Pagination

- [x] 5.1 Update `PhotoService` method (`getPhotosForSession`) to query totals and return sliced lists
- [x] 5.2 Update Booth Session controller route (`GET /api/booth-sessions/:id/photos`) to accept pagination query parameters and return paginated envelopes
- [x] 5.3 Update Public controller route (`GET /api/public/photos/:session_code`) to accept pagination query parameters and return paginated envelopes

## 6. Menu System Pagination

- [x] 6.1 Update `MenuService` methods (`getMenus`, `getSubMenus`) to query totals and return sliced lists
- [x] 6.2 Update Menu controller routes (`GET /api/menus`, `GET /api/sub-menus`) to accept pagination query parameters and return paginated envelopes

## 7. Verification

- [x] 7.1 Verify compilation with `bun x tsc --noEmit`
- [x] 7.2 Verify Swagger API documentation outputs the correct parameter specifications and pagination schemas
