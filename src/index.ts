import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { swagger } from "@elysiajs/swagger";
import { routes } from "./routes";

const port = process.env.PORT || 3000;

const app = new Elysia()
  .use(
    swagger({
      path: "/swagger",
      documentation: {
        info: {
          title: "momenKita API Documentation",
          version: "1.0.0",
          description: "API specifications for the momenKita Photobooth Management application backend.",
        },
        tags: [
          { name: "Auth", description: "User session and Authentication operations" },
          { name: "RBAC", description: "Role-Based Access Control configuration" },
        ],
        components: {
          securitySchemes: {
            bearerAuth: {
              type: "http",
              scheme: "bearer",
              bearerFormat: "JWT",
            },
          },
        },
      },
    })
  )
  .use(cors())
  .use(routes)
  .listen(port);

console.log(
  `🚀 Server is running at http://${app.server?.hostname}:${app.server?.port}`
);
export type App = typeof app;
