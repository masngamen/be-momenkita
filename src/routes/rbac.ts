import { Elysia, t } from "elysia";
import { rbacService } from "../services/rbac.service";
import { rbacMiddleware } from "../middleware/rbac";
import { paginationQuerySchema, paginatedResponse } from "../utils/pagination";

export const rbacRoutes = new Elysia({ prefix: "/rbac" })
  .use(rbacMiddleware)
  .post(
    "/roles",
    async ({ body, hasPermission, set }) => {
      await hasPermission("rbac:manage");
      const { name, description } = body;
      try {
        const newRole = await rbacService.createRole(name, description);
        return newRole;
      } catch (err: any) {
        set.status = 400;
        return { message: err.message };
      }
    },
    {
      body: t.Object({
        name: t.String({ minLength: 3, maxLength: 50 }),
        description: t.Optional(t.String({ maxLength: 255 })),
      }),
      detail: {
        tags: ["RBAC"],
        summary: "Create a new role",
        description: "Creates a new user access role inside the database. Requires rbac:manage permission.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .get(
    "/roles",
    async ({ query, hasPermission }) => {
      await hasPermission("rbac:manage");
      const page = query.page ?? 1;
      const limit = query.limit ?? 10;
      const { data, total } = await rbacService.getRoles(page, limit);
      return paginatedResponse(data, total, page, limit);
    },
    {
      query: paginationQuerySchema,
      detail: {
        tags: ["RBAC"],
        summary: "List all roles",
        description: "Retrieves a list of all configured user access roles. Requires rbac:manage permission.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .post(
    "/permissions",
    async ({ body, hasPermission, set }) => {
      await hasPermission("rbac:manage");
      const { name, description } = body;
      try {
        const newPerm = await rbacService.createPermission(name, description);
        return newPerm;
      } catch (err: any) {
        set.status = 400;
        return { message: err.message };
      }
    },
    {
      body: t.Object({
        name: t.String({ minLength: 3, maxLength: 100 }),
        description: t.Optional(t.String({ maxLength: 255 })),
      }),
      detail: {
        tags: ["RBAC"],
        summary: "Create a new permission",
        description: "Creates a new system permission rule. Requires rbac:manage permission.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .get(
    "/permissions",
    async ({ query, hasPermission }) => {
      await hasPermission("rbac:manage");
      const page = query.page ?? 1;
      const limit = query.limit ?? 10;
      const { data, total } = await rbacService.getPermissions(page, limit);
      return paginatedResponse(data, total, page, limit);
    },
    {
      query: paginationQuerySchema,
      detail: {
        tags: ["RBAC"],
        summary: "List all permissions",
        description: "Retrieves all configured system permissions. Requires rbac:manage permission.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .post(
    "/users/:id/roles",
    async ({ params, body, hasPermission, set }) => {
      await hasPermission("rbac:manage");
      const userId = params.id;
      const { roleId } = body;
      try {
        const assignment = await rbacService.assignRoleToUser(userId, roleId);
        return assignment;
      } catch (err: any) {
        set.status = 400;
        return { message: err.message };
      }
    },
    {
      body: t.Object({
        roleId: t.String({ format: "uuid" }),
      }),
      params: t.Object({
        id: t.String({ format: "uuid" }),
      }),
      detail: {
        tags: ["RBAC"],
        summary: "Assign role to user",
        description: "Binds a user to an access role. Invalidates the user's active permissions cache. Requires rbac:manage permission.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .delete(
    "/users/:id/roles/:roleId",
    async ({ params, hasPermission, set }) => {
      await hasPermission("rbac:manage");
      const userId = params.id;
      const roleId = params.roleId;
      try {
        const result = await rbacService.removeRoleFromUser(userId, roleId);
        if (result.length === 0) {
          set.status = 404;
          return { message: "User-role mapping not found" };
        }
        return { message: "Role removed from user successfully" };
      } catch (err: any) {
        set.status = 400;
        return { message: err.message };
      }
    },
    {
      params: t.Object({
        id: t.String({ format: "uuid" }),
        roleId: t.String({ format: "uuid" }),
      }),
      detail: {
        tags: ["RBAC"],
        summary: "Remove role from user",
        description: "Revokes an assigned access role from a user, flushing their permissions cache. Requires rbac:manage permission.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .post(
    "/roles/:id/permissions",
    async ({ params, body, hasPermission, set }) => {
      await hasPermission("rbac:manage");
      const roleId = params.id;
      const { permissionId } = body;
      try {
        const assignment = await rbacService.assignPermissionToRole(roleId, permissionId);
        return assignment;
      } catch (err: any) {
        set.status = 400;
        return { message: err.message };
      }
    },
    {
      body: t.Object({
        permissionId: t.String({ format: "uuid" }),
      }),
      params: t.Object({
        id: t.String({ format: "uuid" }),
      }),
      detail: {
        tags: ["RBAC"],
        summary: "Assign permission to role",
        description: "Binds a system permission to an access role. Invalidates the permissions cache for all users holding this role. Requires rbac:manage permission.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .delete(
    "/roles/:id/permissions/:permissionId",
    async ({ params, hasPermission, set }) => {
      await hasPermission("rbac:manage");
      const roleId = params.id;
      const permissionId = params.permissionId;
      try {
        const result = await rbacService.removePermissionFromRole(roleId, permissionId);
        if (result.length === 0) {
          set.status = 404;
          return { message: "Role-permission mapping not found" };
        }
        return { message: "Permission removed from role successfully" };
      } catch (err: any) {
        set.status = 400;
        return { message: err.message };
      }
    },
    {
      params: t.Object({
        id: t.String({ format: "uuid" }),
        permissionId: t.String({ format: "uuid" }),
      }),
      detail: {
        tags: ["RBAC"],
        summary: "Remove permission from role",
        description: "Revokes a mapped permission from an access role, flushing cached permissions for associated users. Requires rbac:manage permission.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .get(
    "/roles/:id/permissions",
    async ({ params, query, hasPermission }) => {
      await hasPermission("rbac:manage");
      const roleId = params.id;
      const page = query.page ?? 1;
      const limit = query.limit ?? 10;
      const { data, total } = await rbacService.getPermissionsByRoleId(roleId, page, limit);
      return paginatedResponse(data, total, page, limit);
    },
    {
      params: t.Object({
        id: t.String({ format: "uuid" }),
      }),
      query: paginationQuerySchema,
      detail: {
        tags: ["RBAC"],
        summary: "Get permissions by role ID",
        description: "Retrieves all system permissions mapped to a specific role. Requires rbac:manage permission.",
        security: [{ bearerAuth: [] }],
      },
    }
  );
