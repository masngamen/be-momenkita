import { Elysia, t } from "elysia";
import { boothSessionService } from "../services/boothSession.service";
import { eventAccessMiddleware } from "../middleware/eventAccess";
import { photoService } from "../services/photo.service";
import { paginationQuerySchema, paginatedResponse } from "../utils/pagination";

export const boothSessionRoutes = new Elysia({ prefix: "/booth-sessions" })
  .use(eventAccessMiddleware)
  .post(
    "/",
    async ({ body, hasPermission, hasEventAccess, set }) => {
      const user = await hasPermission("booth:create");
      const { eventsId, expiresAt } = body;

      // Enforce owner/editor access to the event
      await hasEventAccess(eventsId, "editor");

      let parsedExpiry: Date | null = null;
      if (expiresAt) {
        parsedExpiry = new Date(expiresAt);
        if (isNaN(parsedExpiry.getTime())) {
          set.status = 400;
          return { message: "Invalid date format for expiresAt" };
        }
      }

      try {
        const session = await boothSessionService.createSession(
          user.userId,
          eventsId,
          parsedExpiry
        );
        return session;
      } catch (err: any) {
        set.status = 400;
        return { message: err.message };
      }
    },
    {
      body: t.Object({
        eventsId: t.String({ format: "uuid" }),
        expiresAt: t.Optional(t.Nullable(t.String())),
      }),
      detail: {
        tags: ["Booth Session"],
        summary: "Create a new booth session",
        description: "Generates a unique 10-character session code and creates a booth session linked to an event. Requires booth:create permission and event editor/owner access.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .get(
    "/:id",
    async ({ params, hasPermission, hasEventAccess, set }) => {
      await hasPermission("booth:read");
      const session = await boothSessionService.getSessionById(params.id);
      if (!session) {
        set.status = 404;
        return { message: "Booth session not found" };
      }

      // Enforce event access checks (viewer or higher)
      await hasEventAccess(session.eventsId, "viewer");

      return session;
    },
    {
      params: t.Object({
        id: t.String({ format: "uuid" }),
      }),
      detail: {
        tags: ["Booth Session"],
        summary: "Get booth session by ID",
        description: "Retrieves details of a booth session, validating guest access level and running lazy expiration checks. Requires booth:read permission and event viewer access.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .put(
    "/:id/status",
    async ({ params, body, hasPermission, hasEventAccess, set }) => {
      const user = await hasPermission("booth:update");
      const { status } = body;

      const session = await boothSessionService.getSessionById(params.id);
      if (!session) {
        set.status = 404;
        return { message: "Booth session not found" };
      }

      // Enforce owner/editor access to the event
      await hasEventAccess(session.eventsId, "editor");

      try {
        const updated = await boothSessionService.updateSessionStatus(
          params.id,
          status as "active" | "completed" | "expired",
          user.userId
        );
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
        status: t.String({ pattern: "^(active|completed|expired)$" }),
      }),
      detail: {
        tags: ["Booth Session"],
        summary: "Update booth session status",
        description: "Updates the status of a booth session (active, completed, or expired). Requires booth:update permission and event editor/owner access.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .put(
    "/:id",
    async ({ params, body, hasPermission, hasEventAccess, set }) => {
      const user = await hasPermission("booth:update");

      const session = await boothSessionService.getSessionById(params.id);
      if (!session) {
        set.status = 404;
        return { message: "Booth session not found" };
      }

      // Enforce owner/editor access to the event
      await hasEventAccess(session.eventsId, "editor");

      const updateFields: any = {};
      if (body.status !== undefined) {
        updateFields.status = body.status;
      }

      if (body.expiresAt !== undefined) {
        if (body.expiresAt === null) {
          updateFields.expiresAt = null;
        } else {
          const parsed = new Date(body.expiresAt);
          if (isNaN(parsed.getTime())) {
            set.status = 400;
            return { message: "Invalid date format for expiresAt" };
          }
          updateFields.expiresAt = parsed;
        }
      }

      try {
        const updated = await boothSessionService.updateSession(
          params.id,
          updateFields,
          user.userId
        );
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
        status: t.Optional(t.String({ pattern: "^(active|completed|expired)$" })),
        expiresAt: t.Optional(t.Nullable(t.String())),
      }),
      detail: {
        tags: ["Booth Session"],
        summary: "Update booth session details",
        description: "Updates booth session details such as expiresAt or status. Requires booth:update permission and event editor/owner access.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .get(
    "/:id/photos",
    async ({ params, query, hasPermission, hasEventAccess, set }) => {
      await hasPermission("photo:read");

      const session = await boothSessionService.getSessionById(params.id);
      if (!session) {
        set.status = 404;
        return { message: "Booth session not found" };
      }

      // Enforce event access (viewer or higher)
      await hasEventAccess(session.eventsId, "viewer");

      const page = query.page ?? 1;
      const limit = query.limit ?? 10;
      const { data, total } = await photoService.getPhotosForSession(params.id, page, limit);
      return paginatedResponse(data, total, page, limit);
    },
    {
      params: t.Object({
        id: t.String({ format: "uuid" }),
      }),
      query: paginationQuerySchema,
      detail: {
        tags: ["Booth Session"],
        summary: "List photos for a booth session",
        description: "Retrieves all active (non-deleted) photos associated with a booth session. Requires photo:read permission and event viewer access.",
        security: [{ bearerAuth: [] }],
      },
    }
  );
