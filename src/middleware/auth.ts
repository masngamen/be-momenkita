import { Elysia } from "elysia";
import { jwt } from "@elysiajs/jwt";

export const authMiddleware = new Elysia()
  .use(
    jwt({
      name: "accessJwt",
      secret: process.env.JWT_ACCESS_SECRET || "default_access_secret_should_be_changed",
    })
  )
  .use(
    jwt({
      name: "refreshJwt",
      secret: process.env.JWT_REFRESH_SECRET || "default_refresh_secret_should_be_changed",
    })
  )
  .derive({ as: "global" }, ({ accessJwt, headers, set }) => {
    return {
      isAuthenticated: async () => {
        const authHeader = headers["authorization"];
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
          set.status = 401;
          throw new Error("Unauthorized: Missing or invalid token format");
        }

        const token = authHeader.split(" ")[1];
        if (!token) {
          set.status = 401;
          throw new Error("Unauthorized: Token missing");
        }

        const payload = await accessJwt.verify(token);
        if (!payload) {
          set.status = 401;
          throw new Error("Unauthorized: Invalid or expired access token");
        }

        return {
          userId: payload.id as string,
          username: payload.username as string,
        };
      },
    };
  });
export type AuthContext = typeof authMiddleware;
