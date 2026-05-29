import { Elysia, t } from "elysia";
import { menuService } from "../services/menu.service";
import { rbacMiddleware } from "../middleware/rbac";
import { paginationQuerySchema, paginatedResponse } from "../utils/pagination";

export const menuRoutes = new Elysia()
  .use(rbacMiddleware)
  .get(
    "/menus/my",
    async ({ isAuthenticated }) => {
      const user = await isAuthenticated();
      return menuService.getUserAccessibleMenus(user.userId);
    },
    {
      detail: {
        tags: ["Menu"],
        summary: "Get user accessible nested menus",
        description: "Retrieves a hierarchical structure of menus and submenus that the authenticated user has permission to access. Sorted by sortOrder.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .group("/menus", (app) =>
    app
      .get(
        "/",
        async ({ query, hasPermission }) => {
          await hasPermission("rbac:manage");
          const page = query.page ?? 1;
          const limit = query.limit ?? 10;
          const { data, total } = await menuService.getMenus(page, limit);
          return paginatedResponse(data, total, page, limit);
        },
        {
          query: paginationQuerySchema,
          detail: {
            tags: ["Menu"],
            summary: "List all menus",
            description: "Lists all configured menus. Requires rbac:manage permission.",
            security: [{ bearerAuth: [] }],
          },
        }
      )
      .post(
        "/",
        async ({ body, hasPermission, set }) => {
          const user = await hasPermission("rbac:manage");
          try {
            const newMenu = await menuService.createMenu(user.userId, body);
            return newMenu;
          } catch (err: any) {
            set.status = 400;
            return { message: err.message };
          }
        },
        {
          body: t.Object({
            name: t.String({ minLength: 1, maxLength: 50 }),
            permissionsId: t.Optional(t.Nullable(t.String({ format: "uuid" }))),
            icon: t.Optional(t.Nullable(t.String({ maxLength: 50 }))),
            routePath: t.Optional(t.Nullable(t.String({ maxLength: 100 }))),
            sortOrder: t.Optional(t.Integer()),
            isVisible: t.Optional(t.Boolean()),
          }),
          detail: {
            tags: ["Menu"],
            summary: "Create a menu item",
            description: "Creates a new main navigation menu item. Requires rbac:manage permission.",
            security: [{ bearerAuth: [] }],
          },
        }
      )
      .put(
        "/:id",
        async ({ params, body, hasPermission, set }) => {
          const user = await hasPermission("rbac:manage");
          try {
            const updated = await menuService.updateMenu(params.id, body, user.userId);
            if (!updated) {
              set.status = 404;
              return { message: "Menu not found" };
            }
            return updated;
          } catch (err: any) {
            set.status = 400;
            return { message: err.message };
          }
        },
        {
          params: t.Object({
            id: t.String({ format: "uuid" }),
          }),
          body: t.Object({
            name: t.Optional(t.String({ minLength: 1, maxLength: 50 })),
            permissionsId: t.Optional(t.Nullable(t.String({ format: "uuid" }))),
            icon: t.Optional(t.Nullable(t.String({ maxLength: 50 }))),
            routePath: t.Optional(t.Nullable(t.String({ maxLength: 100 }))),
            sortOrder: t.Optional(t.Integer()),
            isVisible: t.Optional(t.Boolean()),
          }),
          detail: {
            tags: ["Menu"],
            summary: "Update a menu item",
            description: "Updates main navigation menu item fields. Requires rbac:manage permission.",
            security: [{ bearerAuth: [] }],
          },
        }
      )
      .delete(
        "/:id",
        async ({ params, hasPermission, set }) => {
          await hasPermission("rbac:manage");
          try {
            const deleted = await menuService.deleteMenu(params.id);
            if (!deleted) {
              set.status = 404;
              return { message: "Menu not found" };
            }
            return { message: "Menu deleted successfully" };
          } catch (err: any) {
            set.status = 400;
            return { message: err.message };
          }
        },
        {
          params: t.Object({
            id: t.String({ format: "uuid" }),
          }),
          detail: {
            tags: ["Menu"],
            summary: "Delete a menu item",
            description: "Deletes a main navigation menu item and cascades deletion to child submenus. Requires rbac:manage permission.",
            security: [{ bearerAuth: [] }],
          },
        }
      )
  )
  .group("/sub-menus", (app) =>
    app
      .get(
        "/",
        async ({ query, hasPermission }) => {
          await hasPermission("rbac:manage");
          const page = query.page ?? 1;
          const limit = query.limit ?? 10;
          const { data, total } = await menuService.getSubMenus(page, limit);
          return paginatedResponse(data, total, page, limit);
        },
        {
          query: paginationQuerySchema,
          detail: {
            tags: ["Menu"],
            summary: "List all sub-menus",
            description: "Lists all configured submenus. Requires rbac:manage permission.",
            security: [{ bearerAuth: [] }],
          },
        }
      )
      .post(
        "/",
        async ({ body, hasPermission, set }) => {
          const user = await hasPermission("rbac:manage");
          try {
            const newSubMenu = await menuService.createSubMenu(user.userId, body);
            return newSubMenu;
          } catch (err: any) {
            set.status = 400;
            return { message: err.message };
          }
        },
        {
          body: t.Object({
            menusId: t.String({ format: "uuid" }),
            name: t.String({ minLength: 1, maxLength: 50 }),
            permissionsId: t.Optional(t.Nullable(t.String({ format: "uuid" }))),
            icon: t.Optional(t.Nullable(t.String({ maxLength: 50 }))),
            routePath: t.String({ maxLength: 100 }),
            sortOrder: t.Optional(t.Integer()),
            isVisible: t.Optional(t.Boolean()),
          }),
          detail: {
            tags: ["Menu"],
            summary: "Create a sub-menu item",
            description: "Creates a new submenu linked to a parent menu. Requires rbac:manage permission.",
            security: [{ bearerAuth: [] }],
          },
        }
      )
      .put(
        "/:id",
        async ({ params, body, hasPermission, set }) => {
          const user = await hasPermission("rbac:manage");
          try {
            const updated = await menuService.updateSubMenu(params.id, body, user.userId);
            if (!updated) {
              set.status = 404;
              return { message: "Submenu not found" };
            }
            return updated;
          } catch (err: any) {
            set.status = 400;
            return { message: err.message };
          }
        },
        {
          params: t.Object({
            id: t.String({ format: "uuid" }),
          }),
          body: t.Object({
            name: t.Optional(t.String({ minLength: 1, maxLength: 50 })),
            permissionsId: t.Optional(t.Nullable(t.String({ format: "uuid" }))),
            icon: t.Optional(t.Nullable(t.String({ maxLength: 50 }))),
            routePath: t.Optional(t.String({ maxLength: 100 })),
            sortOrder: t.Optional(t.Integer()),
            isVisible: t.Optional(t.Boolean()),
          }),
          detail: {
            tags: ["Menu"],
            summary: "Update a sub-menu item",
            description: "Updates fields on a submenu item. Requires rbac:manage permission.",
            security: [{ bearerAuth: [] }],
          },
        }
      )
      .delete(
        "/:id",
        async ({ params, hasPermission, set }) => {
          await hasPermission("rbac:manage");
          try {
            const deleted = await menuService.deleteSubMenu(params.id);
            if (!deleted) {
              set.status = 404;
              return { message: "Submenu not found" };
            }
            return { message: "Submenu deleted successfully" };
          } catch (err: any) {
            set.status = 400;
            return { message: err.message };
          }
        },
        {
          params: t.Object({
            id: t.String({ format: "uuid" }),
          }),
          detail: {
            tags: ["Menu"],
            summary: "Delete a sub-menu item",
            description: "Deletes a submenu item. Requires rbac:manage permission.",
            security: [{ bearerAuth: [] }],
          },
        }
      )
  );
