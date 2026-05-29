## Why

A photobooth application needs a backend API to manage events, store photos on Google Drive, and control access via user roles. The system must support two access modes: authenticated users for administrative tasks and public access for event attendees to download photos via session codes.

## What Changes

- New RESTful API backend for photobooth management
- User authentication with JWT and role-based access control (RBAC)
- Integration with external upload service to store photos on Google Drive, with metadata/links stored in PostgreSQL
- Event management with user assignment (owner/editor/viewer per event)
- Public photo access via unique session codes (no authentication required)
- Dynamic sidebar menu system driven by permissions

## Capabilities

## New Capabilities

- `user-auth`: User registration, login, JWT token generation, password hashing
- `rbac`: Role and permission management with middleware for access control
- `event-management`: CRUD operations for events with user assignment
- `booth-session`: Generate and manage booth session codes for events
- `photo-management`: Forward uploaded photos to external upload service, store returned Google Drive metadata and links
- `public-photo-access`: Download photos via session code without authentication
- `menu-system`: Dynamic menu/permission-driven sidebar for frontend

## Modified Capabilities

- (none - this is a new project)

## Impact

- New backend service (Bun.js/Node.js with Express or Elysia)
- PostgreSQL database with new `event_users` table for user-event assignments
- External upload application HTTP integration for photo storage
- JWT-based authentication middleware
- Public API endpoints for guest photo access
