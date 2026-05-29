## 1. Project Setup

- [x] 1.1 Initialize Bun.js project with `bun init`
- [x] 1.2 Install dependencies: Elysia, Drizzle ORM, @elysiajs/jwt, @elysiajs/cors, bcrypt, drizzle-kit
- [x] 1.3 Set up project structure: src/routes, src/services, src/middleware, src/db
- [x] 1.4 Configure TypeScript with strict mode
- [x] 1.5 Create .env.example with required variables (DATABASE_URL, JWT_SECRET, EXTERNAL_UPLOAD_*)

## 2. Database Schema

- [x] 2.1 Add event_users table to base-SQL-data.sql
- [x] 2.2 Create Drizzle schema file matching PostgreSQL tables
- [x] 2.3 Set up database migration script
- [x] 2.4 Create seed script for default roles (super_admin, event_manager, photographer)
- [x] 2.5 Create seed script for default permissions (menu:*, event:*, photo:*, booth:*, user:*)

## 3. Authentication Module

- [x] 3.1 Implement user registration endpoint (POST /api/auth/register)
- [x] 3.2 Implement user login endpoint (POST /api/auth/login)
- [x] 3.3 Implement JWT access token generation (15 min expiry)
- [x] 3.4 Implement refresh token generation and storage (7 day expiry)
- [x] 3.5 Implement token refresh endpoint (POST /api/auth/refresh)
- [x] 3.6 Implement logout endpoint (POST /api/auth/logout)
- [x] 3.7 Create auth middleware for protected routes
- [x] 3.8 Add password hashing with bcrypt (cost factor 12)

## 4. Role-Based Access Control

- [x] 4.1 Create roles CRUD endpoints (GET/POST /api/roles)
- [x] 4.2 Create permissions CRUD endpoints (GET/POST /api/permissions)
- [x] 4.3 Implement role assignment to users (POST /api/users/:id/roles)
- [x] 4.4 Implement permission assignment to roles (POST /api/roles/:id/permissions)
- [x] 4.5 Create RBAC middleware to check permissions
- [x] 4.6 Add user roles and permissions to authenticated user response

## 5. Event Management

- [x] 5.1 Create events CRUD endpoints (GET, POST /api/events)
- [x] 5.2 Create event by ID endpoint (GET /api/events/:id)
- [x] 5.3 Create event update endpoint (PUT /api/events/:id)
- [x] 5.4 Create event delete endpoint (DELETE /api/events/:id)
- [x] 5.5 Implement user assignment to events (POST /api/events/:id/users)
- [x] 5.6 Implement event_users listing (GET /api/events/:id/users)
- [x] 5.7 Add access_type enforcement middleware (owner/editor/viewer)
- [x] 5.8 Create user events listing (GET /api/events/my)

## 6. Booth Sessions

- [x] 6.1 Create booth_sessions CRUD endpoints
- [x] 6.2 Implement cryptographically secure session code generation (10 chars)
- [x] 6.3 Add session expiration validation
- [x] 6.4 Create session status update endpoint (PUT /api/booth-sessions/:id/status)
- [x] 6.5 Implement automatic expiration check middleware

## 7. Photo Management

- [x] 7.1 Set up HTTP client configuration for external upload service
- [x] 7.2 Implement photo upload forwarding to external upload service (POST /api/photos/upload)
- [x] 7.3 Store photo metadata in photos table (gdrive_file_id, links)
- [x] 7.4 Create photos listing by booth session (GET /api/booth-sessions/:id/photos)
- [x] 7.5 Implement soft delete for photos (DELETE /api/photos/:id)
- [x] 7.6 Implement photo restore endpoint (POST /api/photos/:id/restore)
- [x] 7.7 Add file size and mime type extraction

## 8. Public Photo Access

- [x] 8.1 Create public photo access endpoint (GET /api/public/photos/:session_code)
- [x] 8.2 Implement session code validation (no auth required)
- [x] 8.3 Add booth session expiration check
- [x] 8.4 Create photo download redirect endpoint (GET /api/public/photos/:id/download)
- [x] 8.5 Add proper error responses (404, 410 Gone)

## 9. Menu System

- [x] 9.1 Create menus CRUD endpoints
- [x] 9.2 Create sub_menus CRUD endpoints
- [x] 9.3 Implement user accessible menus endpoint (GET /api/menus/my)
- [x] 9.4 Add permission-based menu filtering
- [x] 9.5 Create menu ordering by sort_order
- [x] 9.6 Implement is_visible filtering

## 10. Integration & Deployment

- [x] 10.1 Add database connection pooling with Drizzle
- [x] 10.2 Configure CORS for frontend access
- [x] 10.3 Add request validation middleware
- [x] 10.4 Create API documentation
- [ ] 10.5 Write unit tests for core functionality
- [ ] 10.6 Set up CI/CD pipeline (GitHub Actions)
