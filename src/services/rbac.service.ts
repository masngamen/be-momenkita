import { db } from "../db";
import { roles, permissions, userRoles, rolePermissions } from "../db/schema";
import { redis } from "../db/redis";
import { eq, and, sql } from "drizzle-orm";

export class RbacService {
  /**
   * Creates a new role.
   */
  async createRole(name: string, description?: string) {
    const [newRole] = await db.insert(roles)
      .values({ name, description })
      .returning();
    return newRole;
  }

  /**
   * Creates a new permission.
   */
  async createPermission(name: string, description?: string) {
    const [newPermission] = await db.insert(permissions)
      .values({ name, description })
      .returning();
    return newPermission;
  }

  /**
   * Assigns a role to a user. Invalidates the user's cached permissions.
   */
  async assignRoleToUser(userId: string, roleId: string) {
    const [assignment] = await db.insert(userRoles)
      .values({ usersId: userId, rolesId: roleId })
      .returning();
    
    // Invalidate user permissions cache
    await this.invalidateUserPermissionsCache(userId);
    return assignment;
  }

  /**
   * Removes a role from a user. Invalidates the user's cached permissions.
   */
  async removeRoleFromUser(userId: string, roleId: string) {
    const result = await db.delete(userRoles)
      .where(and(
        eq(userRoles.usersId, userId),
        eq(userRoles.rolesId, roleId)
      ))
      .returning();

    // Invalidate user permissions cache
    await this.invalidateUserPermissionsCache(userId);
    return result;
  }

  /**
   * Assigns a permission to a role. Invalidates cached permissions for all users having this role.
   */
  async assignPermissionToRole(roleId: string, permissionId: string) {
    const [assignment] = await db.insert(rolePermissions)
      .values({ rolesId: roleId, permissionsId: permissionId })
      .returning();
    
    // Find all users assigned to this role and invalidate their caches
    const usersWithRole = await db.select({ usersId: userRoles.usersId })
      .from(userRoles)
      .where(eq(userRoles.rolesId, roleId));

    for (const u of usersWithRole) {
      await this.invalidateUserPermissionsCache(u.usersId);
    }

    return assignment;
  }

  /**
   * Removes a permission from a role. Invalidates cached permissions for all users having this role.
   */
  async removePermissionFromRole(roleId: string, permissionId: string) {
    const result = await db.delete(rolePermissions)
      .where(and(
        eq(rolePermissions.rolesId, roleId),
        eq(rolePermissions.permissionsId, permissionId)
      ))
      .returning();
    
    // Find all users assigned to this role and invalidate their caches
    const usersWithRole = await db.select({ usersId: userRoles.usersId })
      .from(userRoles)
      .where(eq(userRoles.rolesId, roleId));

    for (const u of usersWithRole) {
      await this.invalidateUserPermissionsCache(u.usersId);
    }

    return result;
  }

  /**
   * Fetches all roles with pagination.
   */
  async getRoles(page: number, limit: number) {
    const offset = (page - 1) * limit;
    const data = await db.select().from(roles).limit(limit).offset(offset);
    const [countResult] = await db.select({ count: sql<number>`count(*)` }).from(roles);
    const total = countResult?.count || 0;
    return { data, total };
  }

  /**
   * Retrieves role names assigned to a user.
   */
  async getUserRoles(userId: string): Promise<string[]> {
    const userRolesList = await db
      .select({
        name: roles.name,
      })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.rolesId, roles.rolesId))
      .where(eq(userRoles.usersId, userId));
    return userRolesList.map((r) => r.name);
  }

  /**
   * Fetches all permissions with pagination.
   */
  async getPermissions(page: number, limit: number) {
    const offset = (page - 1) * limit;
    const data = await db.select().from(permissions).limit(limit).offset(offset);
    const [countResult] = await db.select({ count: sql<number>`count(*)` }).from(permissions);
    const total = countResult?.count || 0;
    return { data, total };
  }

  /**
   * Retrieves unique permission names for a user, using Redis cache if populated.
   */
  async getUserPermissions(userId: string): Promise<string[]> {
    const cacheKey = `user:permissions:${userId}`;
    
    // Check cache
    const cacheExists = await redis.exists(cacheKey);
    if (cacheExists) {
      return redis.smembers(cacheKey);
    }

    // Cache miss - query Database
    const userPerms = await db
      .select({
        name: permissions.name,
      })
      .from(userRoles)
      .innerJoin(rolePermissions, eq(userRoles.rolesId, rolePermissions.rolesId))
      .innerJoin(permissions, eq(rolePermissions.permissionsId, permissions.permissionsId))
      .where(eq(userRoles.usersId, userId));

    const permissionNames = userPerms.map((p) => p.name);

    if (permissionNames.length > 0) {
      // Seed Redis cache as a Set with 7 day expiry
      await redis.sadd(cacheKey, ...permissionNames);
      await redis.expire(cacheKey, 604800);
    }

    return permissionNames;
  }

  /**
   * Invalidates a user's permissions cache key in Redis.
   */
  async invalidateUserPermissionsCache(userId: string) {
    const cacheKey = `user:permissions:${userId}`;
    await redis.del(cacheKey);
  }

  /**
   * Retrieves permissions mapped to a specific role ID with pagination.
   */
  async getPermissionsByRoleId(roleId: string, page: number, limit: number) {
    const offset = (page - 1) * limit;

    const data = await db
      .select({
        permissionsId: permissions.permissionsId,
        name: permissions.name,
        description: permissions.description,
      })
      .from(rolePermissions)
      .innerJoin(permissions, eq(rolePermissions.permissionsId, permissions.permissionsId))
      .where(eq(rolePermissions.rolesId, roleId))
      .limit(limit)
      .offset(offset);

    const [countResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(rolePermissions)
      .where(eq(rolePermissions.rolesId, roleId));

    const total = countResult?.count || 0;
    return { data, total };
  }
}

export const rbacService = new RbacService();
