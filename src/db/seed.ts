import { db } from "./index";
import { users, roles, permissions, rolePermissions, userRoles, menus, subMenus } from "./schema";
import bcrypt from "bcrypt";

async function main() {
  console.log("🌱 Database seeding started...");

  try {
    // 1. Seed Default Permissions
    const defaultPermissions = [
      { name: "menu:dashboard", description: "Access Dashboard Menu" },
      { name: "menu:events", description: "Access Events Menu" },
      { name: "menu:settings", description: "Access Settings Menu" },
      { name: "rbac:manage", description: "Manage RBAC roles and permissions" },
      { name: "event:create", description: "Create events" },
      { name: "event:read", description: "View events" },
      { name: "event:update", description: "Update events" },
      { name: "event:delete", description: "Delete events" },
      { name: "photo:upload", description: "Upload event photos" },
      { name: "photo:read", description: "View event photos" },
      { name: "photo:delete", description: "Soft delete event photos" },
      { name: "photo:restore", description: "Restore soft deleted photos" },
      { name: "booth:create", description: "Generate booth sessions" },
      { name: "booth:read", description: "View booth sessions" },
      { name: "booth:update", description: "Update booth sessions" },
      { name: "booth:delete", description: "Delete booth sessions" },
      { name: "user:create", description: "Create system users" },
      { name: "user:read", description: "View system users" },
      { name: "user:update", description: "Modify system users" },
      { name: "user:delete", description: "Delete system users" },
    ];

    console.log("Inserting permissions...");
    const seededPermissions = await db.insert(permissions)
      .values(defaultPermissions)
      .onConflictDoNothing()
      .returning();

    // Map permissions by name for easier lookup
    const allPermissions = await db.select().from(permissions);
    const permMap = new Map(allPermissions.map((p) => [p.name, p.permissionsId]));

    // 2. Seed Default Roles
    const defaultRoles = [
      { name: "super_admin", description: "Super Administrator - Full System Access" },
      { name: "event_manager", description: "Event Manager - Event & Session Coordination" },
      { name: "photographer", description: "Photographer - Upload and Manage Event Photos" },
    ];

    console.log("Inserting roles...");
    const seededRoles = await db.insert(roles)
      .values(defaultRoles)
      .onConflictDoNothing()
      .returning();

    const allRoles = await db.select().from(roles);
    const roleMap = new Map(allRoles.map((r) => [r.name, r.rolesId]));

    // 3. Connect Roles to Permissions
    const superAdminId = roleMap.get("super_admin")!;
    const eventManagerId = roleMap.get("event_manager")!;
    const photographerId = roleMap.get("photographer")!;

    const rbacLinks: Array<{ rolesId: string; permissionsId: string }> = [];

    // Super Admin gets all permissions
    for (const permId of permMap.values()) {
      rbacLinks.push({ rolesId: superAdminId, permissionsId: permId });
    }

    // Event Manager permissions
    const managerPerms = [
      "menu:dashboard", "menu:events",
      "event:create", "event:read", "event:update",
      "photo:read",
      "booth:create", "booth:read", "booth:update"
    ];
    for (const name of managerPerms) {
      const permId = permMap.get(name);
      if (permId) rbacLinks.push({ rolesId: eventManagerId, permissionsId: permId });
    }

    // Photographer permissions
    const photographerPerms = [
      "menu:dashboard", "menu:events",
      "event:read",
      "photo:upload", "photo:read", "photo:delete",
      "booth:read"
    ];
    for (const name of photographerPerms) {
      const permId = permMap.get(name);
      if (permId) rbacLinks.push({ rolesId: photographerId, permissionsId: permId });
    }

    console.log("Linking roles with permissions...");
    await db.insert(rolePermissions)
      .values(rbacLinks)
      .onConflictDoNothing();

    // 4. Seed default super admin user
    const saltRounds = 12;
    const adminPasswordHash = await bcrypt.hash("AdminPassword123!", saltRounds);

    console.log("Inserting default super admin user...");
    const adminUser = {
      username: "superadmin",
      email: "superadmin@momenkita.com",
      passwordHash: adminPasswordHash,
      isActive: true,
    };

    const insertedUsers = await db.insert(users)
      .values(adminUser)
      .onConflictDoNothing()
      .returning();

    // Link admin user to super_admin role
    const allUsers = await db.select().from(users);
    const adminUserRecord = allUsers.find(u => u.username === "superadmin");
    if (adminUserRecord) {
      await db.insert(userRoles)
        .values({
          usersId: adminUserRecord.usersId,
          rolesId: superAdminId,
        })
        .onConflictDoNothing();
    }

    // 5. Seed Sidebar Menus & Submenus
    console.log("Inserting sidebar menus...");

    // Main menus
    const menuItems = [
      {
        permissionsId: permMap.get("menu:dashboard")!,
        name: "Dashboard",
        icon: "dashboard",
        routePath: "/dashboard",
        sortOrder: 1,
        isVisible: true,
      },
      {
        permissionsId: permMap.get("menu:events")!,
        name: "Events",
        icon: "calendar",
        routePath: "/events",
        sortOrder: 2,
        isVisible: true,
      },
      {
        permissionsId: permMap.get("menu:settings")!,
        name: "Settings",
        icon: "settings",
        routePath: "/settings",
        sortOrder: 3,
        isVisible: true,
      }
    ];

    await db.insert(menus).values(menuItems).onConflictDoNothing();

    const allMenus = await db.select().from(menus);
    const eventsMenu = allMenus.find(m => m.name === "Events")!;
    const settingsMenu = allMenus.find(m => m.name === "Settings")!;

    // Submenus
    const submenuItems = [
      {
        menusId: eventsMenu.menusId,
        permissionsId: permMap.get("event:read")!,
        name: "All Events",
        icon: "list",
        routePath: "/events/list",
        sortOrder: 1,
        isVisible: true,
      },
      {
        menusId: eventsMenu.menusId,
        permissionsId: permMap.get("event:create")!,
        name: "Create Event",
        icon: "plus",
        routePath: "/events/create",
        sortOrder: 2,
        isVisible: true,
      },
      {
        menusId: settingsMenu.menusId,
        permissionsId: permMap.get("user:read")!,
        name: "User Management",
        icon: "users",
        routePath: "/settings/users",
        sortOrder: 1,
        isVisible: true,
      },
      {
        menusId: settingsMenu.menusId,
        permissionsId: permMap.get("user:read")!, // Using read as proxy for RBAC management
        name: "Roles & Permissions",
        icon: "shield",
        routePath: "/settings/rbac",
        sortOrder: 2,
        isVisible: true,
      }
    ];

    await db.insert(subMenus).values(submenuItems).onConflictDoNothing();

    console.log("🌱 Database seeding completed successfully!");
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

main().then(() => process.exit(0));
