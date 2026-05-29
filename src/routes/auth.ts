import { Elysia, t } from "elysia";
import { authService } from "../services/auth.service";
import { rbacService } from "../services/rbac.service";
import { authMiddleware } from "../middleware/auth";
import { hashPassword, comparePassword } from "../utils/crypto";

export const authRoutes = new Elysia({ prefix: "/auth" })
  .use(authMiddleware)
  .post(
    "/register",
    async ({ body, set }) => {
      const { email, password, username } = body;
      try {
        const hashedPassword = await hashPassword(password);
        const newUser = await authService.registerUser(email, hashedPassword, username);
        return newUser;
      } catch (err: any) {
        set.status = 400;
        return { message: err.message };
      }
    },
    {
      body: t.Object({
        email: t.String({ format: "email" }),
        password: t.String({ minLength: 8 }),
        username: t.Optional(t.String({ minLength: 3 })),
      }),
      detail: {
        tags: ["Auth"],
        summary: "Register a new user",
        description: "Registers a user account in PostgreSQL with a bcrypt hashed password.",
      },
    }
  )
  .post(
    "/login",
    async ({ body, set, accessJwt, refreshJwt }) => {
      const { email, password } = body;
      const user = await authService.getUserByEmail(email);
      if (!user || !user.isActive) {
        set.status = 401;
        return { message: "Invalid credentials" };
      }

      const isValid = await comparePassword(password, user.passwordHash);
      if (!isValid) {
        set.status = 401;
        return { message: "Invalid credentials" };
      }

      const accessToken = await accessJwt.sign({ id: user.usersId, username: user.username || "" });
      const refreshToken = await refreshJwt.sign({ id: user.usersId });

      await authService.createSession(user.usersId, refreshToken);

      const rolesList = await rbacService.getUserRoles(user.usersId);
      const permissionsList = await rbacService.getUserPermissions(user.usersId);

      return {
        accessToken,
        refreshToken,
        user: {
          id: user.usersId,
          username: user.username,
          email: user.email,
          roles: rolesList,
          permissions: permissionsList,
        },
      };
    },
    {
      body: t.Object({
        email: t.String({ format: "email" }),
        password: t.String(),
      }),
      detail: {
        tags: ["Auth"],
        summary: "Log in user",
        description: "Authenticates credentials and returns access & refresh tokens along with user roles and permissions.",
      },
    }
  )
  .post(
    "/refresh",
    async ({ body, set, accessJwt, refreshJwt }) => {
      const { refreshToken } = body;
      
      const payload = await refreshJwt.verify(refreshToken);
      if (!payload) {
        set.status = 401;
        return { message: "Invalid refresh token" };
      }

      const newRefreshToken = await refreshJwt.sign({ id: payload.id as string });
      const userId = await authService.verifyAndRotateSession(refreshToken, newRefreshToken);

      if (!userId) {
        set.status = 401;
        return { message: "Refresh token is expired or revoked" };
      }

      const user = await authService.getUserById(userId);
      const accessToken = await accessJwt.sign({ 
        id: userId, 
        username: user?.username || "" 
      });

      return {
        accessToken,
        refreshToken: newRefreshToken,
      };
    },
    {
      body: t.Object({
        refreshToken: t.String(),
      }),
      detail: {
        tags: ["Auth"],
        summary: "Rotate refresh token",
        description: "Exchanges an active refresh token for a new set of access and refresh tokens.",
      },
    }
  )
  .post(
    "/logout",
    async ({ body }) => {
      const { refreshToken } = body;
      await authService.revokeSession(refreshToken);
      return { message: "Logged out successfully" };
    },
    {
      body: t.Object({
        refreshToken: t.String(),
      }),
      detail: {
        tags: ["Auth"],
        summary: "Log out user",
        description: "Revokes and deletes the active session refresh token from Redis.",
      },
    }
  );
