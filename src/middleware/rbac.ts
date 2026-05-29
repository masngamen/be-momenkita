import { Elysia } from "elysia";
import { authMiddleware } from "./auth";
import { rbacService } from "../services/rbac.service";

export const rbacMiddleware = new Elysia()
  .use(authMiddleware)
  .derive({ as: "global" }, ({ isAuthenticated, set }) => {
    return {
      hasPermission: async (requiredPermission: string) => {
        const user = await isAuthenticated();
        const permissionsList = await rbacService.getUserPermissions(user.userId);
        
        if (!permissionsList.includes(requiredPermission)) {
          set.status = 403;
          throw new Error("Forbidden: Insufficient permissions");
        }
        
        return user;
      },
    };
  });
export type RbacContext = typeof rbacMiddleware;
