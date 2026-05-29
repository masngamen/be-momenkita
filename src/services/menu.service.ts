import { db } from "../db";
import { menus, subMenus, permissions } from "../db/schema";
import { rbacService } from "./rbac.service";
import { eq, sql } from "drizzle-orm";

export class MenuService {
  /**
   * Creates a new main menu item.
   */
  async createMenu(
    userId: string,
    data: {
      name: string;
      permissionsId?: string | null;
      icon?: string | null;
      routePath?: string | null;
      sortOrder?: number;
      isVisible?: boolean;
    }
  ) {
    const inserted = await db
      .insert(menus)
      .values({
        name: data.name,
        permissionsId: data.permissionsId || null,
        icon: data.icon || null,
        routePath: data.routePath || null,
        sortOrder: data.sortOrder ?? 0,
        isVisible: data.isVisible ?? true,
        createdBy: userId,
        updatedBy: userId,
      })
      .returning();

    const newMenu = inserted[0];
    if (!newMenu) throw new Error("Failed to create menu");
    return newMenu;
  }

  /**
   * Updates an existing main menu item.
   */
  async updateMenu(
    id: string,
    data: Partial<{
      name: string;
      permissionsId: string | null;
      icon: string | null;
      routePath: string | null;
      sortOrder: number;
      isVisible: boolean;
    }>,
    userId: string
  ) {
    const updated = await db
      .update(menus)
      .set({
        ...data,
        updatedBy: userId,
        updatedAt: new Date(),
      })
      .where(eq(menus.menusId, id))
      .returning();

    return updated[0] || null;
  }

  /**
   * Deletes a main menu item (cascades to submenus).
   */
  async deleteMenu(id: string) {
    const deleted = await db
      .delete(menus)
      .where(eq(menus.menusId, id))
      .returning();
    return deleted[0] || null;
  }

  /**
   * Retrieves all main menus for admin.
   */
  async getMenus(page: number, limit: number) {
    const offset = (page - 1) * limit;
    const data = await db.select().from(menus).orderBy(menus.sortOrder).limit(limit).offset(offset);
    const [countResult] = await db.select({ count: sql<number>`count(*)` }).from(menus);
    const total = countResult?.count || 0;
    return { data, total };
  }

  /**
   * Creates a new submenu item.
   */
  async createSubMenu(
    userId: string,
    data: {
      menusId: string;
      name: string;
      permissionsId?: string | null;
      icon?: string | null;
      routePath: string;
      sortOrder?: number;
      isVisible?: boolean;
    }
  ) {
    const inserted = await db
      .insert(subMenus)
      .values({
        menusId: data.menusId,
        name: data.name,
        permissionsId: data.permissionsId || null,
        icon: data.icon || null,
        routePath: data.routePath,
        sortOrder: data.sortOrder ?? 0,
        isVisible: data.isVisible ?? true,
        createdBy: userId,
        updatedBy: userId,
      })
      .returning();

    const newSubMenu = inserted[0];
    if (!newSubMenu) throw new Error("Failed to create sub menu");
    return newSubMenu;
  }

  /**
   * Updates an existing submenu item.
   */
  async updateSubMenu(
    id: string,
    data: Partial<{
      name: string;
      permissionsId: string | null;
      icon: string | null;
      routePath: string;
      sortOrder: number;
      isVisible: boolean;
    }>,
    userId: string
  ) {
    const updated = await db
      .update(subMenus)
      .set({
        ...data,
        updatedBy: userId,
        updatedAt: new Date(),
      })
      .where(eq(subMenus.subMenusId, id))
      .returning();

    return updated[0] || null;
  }

  /**
   * Deletes a submenu item.
   */
  async deleteSubMenu(id: string) {
    const deleted = await db
      .delete(subMenus)
      .where(eq(subMenus.subMenusId, id))
      .returning();
    return deleted[0] || null;
  }

  /**
   * Retrieves all submenus for admin.
   */
  async getSubMenus(page: number, limit: number) {
    const offset = (page - 1) * limit;
    const data = await db.select().from(subMenus).orderBy(subMenus.sortOrder).limit(limit).offset(offset);
    const [countResult] = await db.select({ count: sql<number>`count(*)` }).from(subMenus);
    const total = countResult?.count || 0;
    return { data, total };
  }

  /**
   * Retrieves all visible menus and submenus, filtered by user's permission set.
   */
  async getUserAccessibleMenus(userId: string) {
    const userPerms = await rbacService.getUserPermissions(userId);

    // 1. Query visible menus ordered by sortOrder
    const allMenus = await db
      .select({
        menusId: menus.menusId,
        permissionsId: menus.permissionsId,
        name: menus.name,
        icon: menus.icon,
        routePath: menus.routePath,
        sortOrder: menus.sortOrder,
        isVisible: menus.isVisible,
        permissionName: permissions.name,
      })
      .from(menus)
      .leftJoin(permissions, eq(menus.permissionsId, permissions.permissionsId))
      .where(eq(menus.isVisible, true))
      .orderBy(menus.sortOrder);

    // 2. Query visible submenus ordered by sortOrder
    const allSubMenus = await db
      .select({
        subMenusId: subMenus.subMenusId,
        menusId: subMenus.menusId,
        permissionsId: subMenus.permissionsId,
        name: subMenus.name,
        icon: subMenus.icon,
        routePath: subMenus.routePath,
        sortOrder: subMenus.sortOrder,
        isVisible: subMenus.isVisible,
        permissionName: permissions.name,
      })
      .from(subMenus)
      .leftJoin(permissions, eq(subMenus.permissionsId, permissions.permissionsId))
      .where(eq(subMenus.isVisible, true))
      .orderBy(subMenus.sortOrder);

    // 3. Filter by permission assignment (either requires no permission, or user has it)
    const allowedMenus = allMenus.filter(
      (m) => !m.permissionName || userPerms.includes(m.permissionName)
    );
    const allowedSubMenus = allSubMenus.filter(
      (s) => !s.permissionName || userPerms.includes(s.permissionName)
    );

    // 4. Build hierarchical tree structure
    const menuMap = new Map<string, any>();
    for (const m of allowedMenus) {
      menuMap.set(m.menusId, {
        menusId: m.menusId,
        name: m.name,
        icon: m.icon,
        routePath: m.routePath,
        sortOrder: m.sortOrder,
        subMenus: [],
      });
    }

    for (const s of allowedSubMenus) {
      const parentMenu = menuMap.get(s.menusId);
      if (parentMenu) {
        parentMenu.subMenus.push({
          subMenusId: s.subMenusId,
          name: s.name,
          icon: s.icon,
          routePath: s.routePath,
          sortOrder: s.sortOrder,
        });
      }
    }

    return Array.from(menuMap.values());
  }
}

export const menuService = new MenuService();
