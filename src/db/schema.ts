import { pgTable, uuid, varchar, boolean, timestamp, integer, text, index, primaryKey, foreignKey, bigint } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// -----------------------------------------------------------------------------
// 1. CORE USER MANAGEMENT
// -----------------------------------------------------------------------------

export const users = pgTable("users", {
  usersId: uuid("users_id").primaryKey().defaultRandom(),
  username: varchar("username", { length: 50 }).unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdBy: uuid("created_by"),
  updatedBy: uuid("updated_by"),
}, (table) => ({
  emailIdx: index("idx_users_email").on(table.email),
  createdByFk: foreignKey({
    columns: [table.createdBy],
    foreignColumns: [table.usersId],
    name: "users_created_by_fkey",
  }).onDelete("set null"),
  updatedByFk: foreignKey({
    columns: [table.updatedBy],
    foreignColumns: [table.usersId],
    name: "users_updated_by_fkey",
  }).onDelete("set null"),
}));

// -----------------------------------------------------------------------------
// 2. AUTHENTICATION & RBAC CONFIGURATIONS
// -----------------------------------------------------------------------------

export const roles = pgTable("roles", {
  rolesId: uuid("roles_id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 50 }).notNull().unique(),
  description: varchar("description", { length: 255 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdBy: uuid("created_by").references(() => users.usersId, { onDelete: "set null" }),
  updatedBy: uuid("updated_by").references(() => users.usersId, { onDelete: "set null" }),
});

export const permissions = pgTable("permissions", {
  permissionsId: uuid("permissions_id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 100 }).notNull().unique(), // e.g., 'menu:dashboard', 'photo:upload'
  description: varchar("description", { length: 255 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdBy: uuid("created_by").references(() => users.usersId, { onDelete: "set null" }),
  updatedBy: uuid("updated_by").references(() => users.usersId, { onDelete: "set null" }),
});

// -----------------------------------------------------------------------------
// 3. SIDEBAR MENU & SUBMENU CONFIGURATIONS
// -----------------------------------------------------------------------------

export const menus = pgTable("menus", {
  menusId: uuid("menus_id").primaryKey().defaultRandom(),
  permissionsId: uuid("permissions_id").references(() => permissions.permissionsId, { onDelete: "set null" }),
  name: varchar("name", { length: 50 }).notNull(),
  icon: varchar("icon", { length: 50 }),
  routePath: varchar("route_path", { length: 100 }),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdBy: uuid("created_by").references(() => users.usersId, { onDelete: "set null" }),
  updatedBy: uuid("updated_by").references(() => users.usersId, { onDelete: "set null" }),
}, (table) => ({
  orderIdx: index("idx_menus_order").on(table.sortOrder),
}));

export const subMenus = pgTable("sub_menus", {
  subMenusId: uuid("sub_menus_id").primaryKey().defaultRandom(),
  menusId: uuid("menus_id").notNull().references(() => menus.menusId, { onDelete: "cascade" }),
  permissionsId: uuid("permissions_id").references(() => permissions.permissionsId, { onDelete: "set null" }),
  name: varchar("name", { length: 50 }).notNull(),
  icon: varchar("icon", { length: 50 }),
  routePath: varchar("route_path", { length: 100 }).notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdBy: uuid("created_by").references(() => users.usersId, { onDelete: "set null" }),
  updatedBy: uuid("updated_by").references(() => users.usersId, { onDelete: "set null" }),
}, (table) => ({
  parentIdx: index("idx_sub_menus_parent").on(table.menusId),
  orderIdx: index("idx_sub_menus_order").on(table.sortOrder),
}));

// -----------------------------------------------------------------------------
// 4. RBAC JUNCTION TABLES
// -----------------------------------------------------------------------------

export const userRoles = pgTable("user_roles", {
  usersId: uuid("users_id").notNull().references(() => users.usersId, { onDelete: "cascade" }),
  rolesId: uuid("roles_id").notNull().references(() => roles.rolesId, { onDelete: "cascade" }),
  assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdBy: uuid("created_by").references(() => users.usersId, { onDelete: "set null" }),
  updatedBy: uuid("updated_by").references(() => users.usersId, { onDelete: "set null" }),
}, (table) => ({
  pk: primaryKey({ columns: [table.usersId, table.rolesId] }),
}));

export const rolePermissions = pgTable("role_permissions", {
  rolesId: uuid("roles_id").notNull().references(() => roles.rolesId, { onDelete: "cascade" }),
  permissionsId: uuid("permissions_id").notNull().references(() => permissions.permissionsId, { onDelete: "cascade" }),
  assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdBy: uuid("created_by").references(() => users.usersId, { onDelete: "set null" }),
  updatedBy: uuid("updated_by").references(() => users.usersId, { onDelete: "set null" }),
}, (table) => ({
  pk: primaryKey({ columns: [table.rolesId, table.permissionsId] }),
}));

// -----------------------------------------------------------------------------
// 5. CORE BUSINESS LOGIC (EVENTS & PHOTOBOOTH SESSIONS)
// -----------------------------------------------------------------------------

export const events = pgTable("events", {
  eventsId: uuid("events_id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 150 }).notNull(),
  description: text("description"),
  location: varchar("location", { length: 255 }),
  startTime: timestamp("start_time", { withTimezone: true }).notNull(),
  endTime: timestamp("end_time", { withTimezone: true }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("scheduled"), // 'scheduled', 'ongoing', 'completed', 'cancelled'
  clientName: varchar("client_name", { length: 100 }),
  accessType: varchar("access_type", { length: 20 }).notNull().default("viewer"), // 'owner', 'editor', 'viewer'
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdBy: uuid("created_by").references(() => users.usersId, { onDelete: "set null" }),
  updatedBy: uuid("updated_by").references(() => users.usersId, { onDelete: "set null" }),
});

export const eventUsers = pgTable("event_users", {
  eventsId: uuid("events_id").notNull().references(() => events.eventsId, { onDelete: "cascade" }),
  usersId: uuid("users_id").notNull().references(() => users.usersId, { onDelete: "cascade" }),
  accessType: varchar("access_type", { length: 20 }).notNull().default("viewer"), // 'owner', 'editor', 'viewer'
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdBy: uuid("created_by").references(() => users.usersId, { onDelete: "set null" }),
  updatedBy: uuid("updated_by").references(() => users.usersId, { onDelete: "set null" }),
}, (table) => ({
  pk: primaryKey({ columns: [table.eventsId, table.usersId] }),
  userIdx: index("idx_event_users_user").on(table.usersId),
}));

export const boothSessions = pgTable("booth_sessions", {
  boothSessionsId: uuid("booth_sessions_id").primaryKey().defaultRandom(),
  eventsId: uuid("events_id").notNull().references(() => events.eventsId, { onDelete: "cascade" }),
  sessionCode: varchar("session_code", { length: 10 }).notNull().unique(),
  status: varchar("status", { length: 20 }).notNull().default("active"), // 'active', 'completed', 'expired'
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdBy: uuid("created_by").references(() => users.usersId, { onDelete: "set null" }),
  updatedBy: uuid("updated_by").references(() => users.usersId, { onDelete: "set null" }),
}, (table) => ({
  eventIdx: index("idx_booth_sessions_event").on(table.eventsId),
  codeIdx: index("idx_booth_sessions_code").on(table.sessionCode),
}));

// -----------------------------------------------------------------------------
// 6. MEDIA MANAGEMENT
// -----------------------------------------------------------------------------

export const photos = pgTable("photos", {
  photosId: uuid("photos_id").primaryKey().defaultRandom(),
  boothSessionsId: uuid("booth_sessions_id").notNull().references(() => boothSessions.boothSessionsId, { onDelete: "cascade" }),
  gdriveFileId: varchar("gdrive_file_id", { length: 255 }).notNull().unique(),
  gdriveViewLink: text("gdrive_view_link").notNull(),
  gdriveDownloadLink: text("gdrive_download_link").notNull(),
  fileSizeBytes: bigint("file_size_bytes", { mode: "bigint" }),
  mimeType: varchar("mime_type", { length: 50 }).default("image/jpeg"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdBy: uuid("created_by").references(() => users.usersId, { onDelete: "set null" }),
  updatedBy: uuid("updated_by").references(() => users.usersId, { onDelete: "set null" }),
}, (table) => ({
  sessionIdx: index("idx_photos_session").on(table.boothSessionsId),
  gdriveIdx: index("idx_photos_gdrive_id").on(table.gdriveFileId),
  deletedAtIdx: index("idx_photos_deleted_at")
    .on(table.deletedAt)
    .where(sql`deleted_at IS NULL`),
}));
