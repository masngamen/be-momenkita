## Context

This is a greenfield backend project for a photobooth management application. The PostgreSQL schema (`base-SQL-data.sql`) defines core tables for users, roles, permissions, menus, events, booth sessions, and photos. A new `event_users` table will be added to link users to events with access types.

The system serves two user groups:
1. **Admin/Staff**: Authenticated users who manage events, photos, and system configuration
2. **Guests/Attendees**: Event attendees who scan QR codes to access and download photos

## Goals / Non-Goals

**Goals:**
- RESTful API backend using Bun.js with Express or Elysia framework
- JWT-based authentication for admin/staff users
- Role-based access control (RBAC) with permissions mapped to menu items
- Integration with external upload service to save photos to Google Drive
- Public endpoints for photo access via session codes (no auth required)
- CRUD for events with user assignment (owner/editor/viewer)
- Soft delete support for photos

**Non-Goals:**
- Mobile app or web frontend implementation
- Email/SMS notifications
- Photo editing or filtering
- Payment processing
- Guest pre-registration

## Decisions

### 1. Runtime: Bun.js over Node.js

**Decision**: Use Bun.js as the JavaScript runtime

**Rationale**: Bun.js offers faster startup times and better performance than Node.js, with native TypeScript support and built-in SQLite client. The schema comments indicate Bun.js was intended.

**Alternative**: Node.js (more mature ecosystem, wider library support)

### 2. Framework: Elysia over Express

**Decision**: Use Elysia.js (涓) for the HTTP framework

**Rationale**: Elysia is a fast, ergonomic framework built for Bun.js with TypeScript-first design. It provides better performance than Express and has built-in plugin support for JWT, CORS, and body parsing.

**Alternative**: Express.js (more popular, larger community)

### 3. ORM: Drizzle over Prisma

**Decision**: Use Drizzle ORM

**Rationale**: Drizzle is a lightweight, TypeScript-first ORM with a SQL-like query syntax. It has better performance than Prisma and generates leaner SQL. The schema comments mention both, but Drizzle aligns better with Bun.js philosophy.

**Alternative**: Prisma (more features, slower performance, larger bundle size)

### 4. Authentication: JWT with Refresh Tokens

**Decision**: Use short-lived access tokens (15 min) + long-lived refresh tokens (7 days)

**Rationale**: Balances security (short access token lifetime) with usability (users don't need to re-login frequently).

**Storage**: Refresh tokens stored in Redis key-value store with automatic TTL expiration (7 days)

### 5. Google Drive via External Upload Service

**Decision**: Integrate with external upload application using HTTP requests

**Rationale**: Leveraging an existing specialized upload service reduces complexity, avoids managing Google Drive service account credentials in this repository, and avoids handling Google API rate limits locally.

**Alternative**: Direct Google Drive API integration using service account credentials (more complex, duplicate responsibility).

### 6. Database Schema Addition

**Decision**: Add `event_users` table for user-event assignment

**Rationale**: The existing `events` table only tracks `created_by`. The `event_users` table enables multiple users to have different access levels (owner/editor/viewer) on the same event.

### 7. Pagination Standard for List Endpoints

**Decision**: Apply offset-based limit/offset pagination to all public and administrative listing endpoints returning list data.

**Rationale**: Slicing database queries prevents out-of-memory overhead, speeds up roundtrips, and feeds layout metadata to front-ends (total items, page indexes, items limits, total pages).

**Standard Request Parameters**:
- `page`: optional integer, default `1`, minimum `1`
- `limit`: optional integer, default `10`, minimum `1`, maximum `100`

**Standard Response Schema**:
```json
{
  "data": [],
  "pagination": {
    "total": 0,
    "page": 1,
    "limit": 10,
    "totalPages": 0
  }
}
```

## Risks / Trade-offs

- [Risk] External upload service downtime → Mitigation: Implement retries and clean error messages to clients
- [Risk] Session codes could be guessed → Mitigation: Use cryptographically random 10-character codes
- [Risk] Photo download without authentication → Mitigation: Session codes expire after event ends
- [Trade-off] Soft delete on photos increases storage → Mitigation: Periodically purge photos older than 90 days

## Migration Plan

1. Create new PostgreSQL schema with `event_users` table
2. Initialize Bun.js project with Drizzle and Elysia
3. Implement authentication module (register, login, JWT)
4. Implement RBAC middleware and role/permission CRUD
5. Implement event management with user assignment
6. Implement booth session generation
7. Implement HTTP forwarder to external upload service
8. Implement public photo access endpoints
9. Seed default roles (super_admin, event_manager, photographer)
10. Deploy and verify

## Open Questions

- Does the external upload service require API key authentication or OAuth tokens?
- What is the maximum file size for photo uploads?
- Should we generate thumbnails for faster gallery loading?
