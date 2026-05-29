-- =============================================================================
-- Photobooth Management Application Database Schema
-- Target: PostgreSQL (Compatible with Bun.js & modern ORMs like Drizzle/Prisma)
-- Configured for Dynamic RBAC, Sidebar Menus, and Event Audit Controls
-- =============================================================================

-- Enable UUID extension if not already present
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -----------------------------------------------------------------------------
-- 1. CORE USER MANAGEMENT
-- -----------------------------------------------------------------------------

CREATE TABLE users (
    users_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(users_id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(users_id) ON DELETE SET NULL
);

-- -----------------------------------------------------------------------------
-- 2. AUTHENTICATION & RBAC CONFIGURATIONS
-- -----------------------------------------------------------------------------

CREATE TABLE roles (
    roles_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(users_id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(users_id) ON DELETE SET NULL
);

CREATE TABLE permissions (
    permissions_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE, -- e.g., 'menu:dashboard', 'photo:upload'
    description VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(users_id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(users_id) ON DELETE SET NULL
);

-- -----------------------------------------------------------------------------
-- 3. SIDEBAR MENU & SUBMENU CONFIGURATIONS (INTEGRATED WITH RBAC)
-- -----------------------------------------------------------------------------

CREATE TABLE menus (
    menus_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    permissions_id UUID REFERENCES permissions(permissions_id) ON DELETE SET NULL, -- The permission required to see this main menu
    name VARCHAR(50) NOT NULL, -- e.g., "Dashboard", "Management", "Settings"
    icon VARCHAR(50), -- Layout icon tags for frontend display
    route_path VARCHAR(100), -- App layout routing url (if it has no sub-menus)
    sort_order INT NOT NULL DEFAULT 0,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(users_id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(users_id) ON DELETE SET NULL
);

CREATE TABLE sub_menus (
    sub_menus_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    menus_id UUID NOT NULL REFERENCES menus(menus_id) ON DELETE CASCADE, -- Parent menu link
    permissions_id UUID REFERENCES permissions(permissions_id) ON DELETE SET NULL, -- Permission required for this sub-menu item
    name VARCHAR(50) NOT NULL, -- e.g., "User Management", "Event Configurations"
    icon VARCHAR(50),
    route_path VARCHAR(100) NOT NULL, -- Nested target frontend routing URL
    sort_order INT NOT NULL DEFAULT 0,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(users_id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(users_id) ON DELETE SET NULL
);

-- -----------------------------------------------------------------------------
-- 4. RBAC JUNCTION TABLES
-- -----------------------------------------------------------------------------

CREATE TABLE user_roles (
    users_id UUID NOT NULL REFERENCES users(users_id) ON DELETE CASCADE,
    roles_id UUID NOT NULL REFERENCES roles(roles_id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(users_id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(users_id) ON DELETE SET NULL,
    PRIMARY KEY (users_id, roles_id)
);

CREATE TABLE role_permissions (
    roles_id UUID NOT NULL REFERENCES roles(roles_id) ON DELETE CASCADE,
    permissions_id UUID NOT NULL REFERENCES permissions(permissions_id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(users_id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(users_id) ON DELETE SET NULL,
    PRIMARY KEY (roles_id, permissions_id)
);

-- -----------------------------------------------------------------------------
-- 5. CORE BUSINESS LOGIC (EVENTS & PHOTOBOOTH SESSIONS)
-- -----------------------------------------------------------------------------

CREATE TABLE events (
    events_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL,
    description TEXT,
    location VARCHAR(255),
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'scheduled', -- 'scheduled', 'ongoing', 'completed', 'cancelled'
    client_name VARCHAR(100),
    access_type VARCHAR(20) NOT NULL DEFAULT 'viewer', -- Enforces: 'owner', 'editor', 'viewer'
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(users_id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(users_id) ON DELETE SET NULL,
    CONSTRAINT check_event_access_type CHECK (access_type IN ('owner', 'editor', 'viewer'))
);

CREATE TABLE event_users (
    events_id UUID NOT NULL REFERENCES events(events_id) ON DELETE CASCADE,
    users_id UUID NOT NULL REFERENCES users(users_id) ON DELETE CASCADE,
    access_type VARCHAR(20) NOT NULL DEFAULT 'viewer', -- Enforces: 'owner', 'editor', 'viewer'
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(users_id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(users_id) ON DELETE SET NULL,
    PRIMARY KEY (events_id, users_id),
    CONSTRAINT check_event_users_access_type CHECK (access_type IN ('owner', 'editor', 'viewer'))
);

CREATE TABLE booth_sessions (
    booth_sessions_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    events_id UUID NOT NULL REFERENCES events(events_id) ON DELETE CASCADE,
    session_code VARCHAR(10) NOT NULL UNIQUE, 
    status VARCHAR(20) NOT NULL DEFAULT 'active', -- 'active', 'completed', 'expired'
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(users_id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(users_id) ON DELETE SET NULL
);

-- -----------------------------------------------------------------------------
-- 6. MEDIA MANAGEMENT
-- -----------------------------------------------------------------------------

CREATE TABLE photos (
    photos_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booth_sessions_id UUID NOT NULL REFERENCES booth_sessions(booth_sessions_id) ON DELETE CASCADE,
    gdrive_file_id VARCHAR(255) NOT NULL UNIQUE,
    gdrive_view_link TEXT NOT NULL,
    gdrive_download_link TEXT NOT NULL,
    file_size_bytes BIGINT,
    mime_type VARCHAR(50) DEFAULT 'image/jpeg',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE, -- Standard Soft Delete support
    created_by UUID REFERENCES users(users_id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(users_id) ON DELETE SET NULL
);

-- -----------------------------------------------------------------------------
-- 7. PERFORMANCE OPTIMIZATION INDEXES
-- -----------------------------------------------------------------------------

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_menus_order ON menus(sort_order);
CREATE INDEX idx_sub_menus_parent ON sub_menus(menus_id);
CREATE INDEX idx_sub_menus_order ON sub_menus(sort_order);
CREATE INDEX idx_booth_sessions_event ON booth_sessions(events_id);
CREATE INDEX idx_booth_sessions_code ON booth_sessions(session_code);
CREATE INDEX idx_photos_session ON photos(booth_sessions_id);
CREATE INDEX idx_photos_gdrive_id ON photos(gdrive_file_id);
CREATE INDEX idx_photos_deleted_at ON photos(deleted_at) WHERE deleted_at IS NULL;
CREATE INDEX idx_event_users_user ON event_users(users_id);