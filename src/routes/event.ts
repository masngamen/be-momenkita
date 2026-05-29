import { Elysia, t } from "elysia";
import { eventService } from "../services/event.service";
import { eventAccessMiddleware } from "../middleware/eventAccess";
import { boothSessionService } from "../services/boothSession.service";
import { paginationQuerySchema, paginatedResponse } from "../utils/pagination";

export const eventRoutes = new Elysia({ prefix: "/events" })
  .use(eventAccessMiddleware)
  .post(
    "/",
    async ({ body, hasPermission, set }) => {
      const user = await hasPermission("event:create");
      const { name, description, location, startTime, endTime, clientName } = body;

      const start = new Date(startTime);
      const end = new Date(endTime);
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        set.status = 400;
        return { message: "Invalid date format for startTime or endTime" };
      }

      try {
        const newEvent = await eventService.createEvent(user.userId, {
          name,
          description,
          location,
          startTime: start,
          endTime: end,
          clientName,
        });
        return newEvent;
      } catch (err: any) {
        set.status = 400;
        return { message: err.message };
      }
    },
    {
      body: t.Object({
        name: t.String({ minLength: 3, maxLength: 150 }),
        description: t.Optional(t.String()),
        location: t.Optional(t.String({ maxLength: 255 })),
        startTime: t.String(),
        endTime: t.String(),
        clientName: t.Optional(t.String({ maxLength: 100 })),
      }),
      detail: {
        tags: ["Event"],
        summary: "Create a new event",
        description: "Creates a new event. Automatically assigns the creator as owner in eventUsers. Requires event:create permission.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .get(
    "/",
    async ({ query, hasPermission }) => {
      const user = await hasPermission("event:read");
      const page = query.page ?? 1;
      const limit = query.limit ?? 10;
      const { data, total } = await eventService.getEventsForUser(user.userId, page, limit);
      return paginatedResponse(data, total, page, limit);
    },
    {
      query: paginationQuerySchema,
      detail: {
        tags: ["Event"],
        summary: "List all accessible events",
        description: "Retrieves all events created by or assigned to the authenticated user. Requires event:read permission.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .get(
    "/my",
    async ({ query, hasPermission }) => {
      const user = await hasPermission("event:read");
      const page = query.page ?? 1;
      const limit = query.limit ?? 10;
      const { data, total } = await eventService.getEventsForUser(user.userId, page, limit);
      return paginatedResponse(data, total, page, limit);
    },
    {
      query: paginationQuerySchema,
      detail: {
        tags: ["Event"],
        summary: "List my accessible events",
        description: "Retrieves all events created by or assigned to the authenticated user. Requires event:read permission.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .get(
    "/:id",
    async ({ params, hasPermission, hasEventAccess }) => {
      await hasPermission("event:read");
      const { event } = await hasEventAccess(params.id, "viewer");
      return event;
    },
    {
      params: t.Object({
        id: t.String({ format: "uuid" }),
      }),
      detail: {
        tags: ["Event"],
        summary: "Get event by ID",
        description: "Retrieves details of a specific event if the user has viewer access or higher. Requires event:read permission.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .put(
    "/:id",
    async ({ params, body, hasPermission, hasEventAccess, set }) => {
      const user = await hasPermission("event:update");
      await hasEventAccess(params.id, "owner");

      const updateFields: any = {};
      if (body.name !== undefined) updateFields.name = body.name;
      if (body.description !== undefined) updateFields.description = body.description;
      if (body.location !== undefined) updateFields.location = body.location;
      if (body.clientName !== undefined) updateFields.clientName = body.clientName;
      if (body.status !== undefined) updateFields.status = body.status;

      if (body.startTime !== undefined) {
        const start = new Date(body.startTime);
        if (isNaN(start.getTime())) {
          set.status = 400;
          return { message: "Invalid date format for startTime" };
        }
        updateFields.startTime = start;
      }

      if (body.endTime !== undefined) {
        const end = new Date(body.endTime);
        if (isNaN(end.getTime())) {
          set.status = 400;
          return { message: "Invalid date format for endTime" };
        }
        updateFields.endTime = end;
      }

      try {
        const updatedEvent = await eventService.updateEvent(params.id, updateFields, user.userId);
        return updatedEvent;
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
        name: t.Optional(t.String({ minLength: 3, maxLength: 150 })),
        description: t.Optional(t.Nullable(t.String())),
        location: t.Optional(t.Nullable(t.String({ maxLength: 255 }))),
        startTime: t.Optional(t.String()),
        endTime: t.Optional(t.String()),
        status: t.Optional(t.String({ pattern: "^(scheduled|ongoing|completed|cancelled)$" })),
        clientName: t.Optional(t.Nullable(t.String({ maxLength: 100 }))),
      }),
      detail: {
        tags: ["Event"],
        summary: "Update event details",
        description: "Updates an event. Requires event:update permission and event owner access.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .delete(
    "/:id",
    async ({ params, hasPermission, hasEventAccess, set }) => {
      await hasPermission("event:delete");
      await hasEventAccess(params.id, "owner");

      try {
        await eventService.deleteEvent(params.id);
        return { message: "Event deleted successfully" };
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
        tags: ["Event"],
        summary: "Delete event",
        description: "Deletes an event. Requires event:delete permission and event owner access.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .post(
    "/:id/users",
    async ({ params, body, hasPermission, hasEventAccess, set }) => {
      const user = await hasPermission("event:update");
      await hasEventAccess(params.id, "owner");

      const { userId, accessType } = body;
      try {
        const assignment = await eventService.assignUserToEvent(
          params.id,
          userId,
          accessType as "owner" | "editor" | "viewer",
          user.userId
        );
        return assignment;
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
        userId: t.String({ format: "uuid" }),
        accessType: t.String({ pattern: "^(owner|editor|viewer)$" }),
      }),
      detail: {
        tags: ["Event"],
        summary: "Assign user to event",
        description: "Assigns or updates a user's access level to a specific event. Requires event:update permission and event owner access.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .get(
    "/:id/users",
    async ({ params, query, hasPermission, hasEventAccess }) => {
      await hasPermission("event:read");
      await hasEventAccess(params.id, "viewer");
      const page = query.page ?? 1;
      const limit = query.limit ?? 10;
      const { data, total } = await eventService.getEventUsers(params.id, page, limit);
      return paginatedResponse(data, total, page, limit);
    },
    {
      params: t.Object({
        id: t.String({ format: "uuid" }),
      }),
      query: paginationQuerySchema,
      detail: {
        tags: ["Event"],
        summary: "List users assigned to event",
        description: "Retrieves a list of users assigned to a specific event. Requires event:read permission and event viewer access.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .get(
    "/:id/booth-sessions",
    async ({ params, query, hasPermission, hasEventAccess }) => {
      await hasPermission("booth:read");
      await hasEventAccess(params.id, "viewer");
      const page = query.page ?? 1;
      const limit = query.limit ?? 10;
      const { data, total } = await boothSessionService.getSessionsForEvent(params.id, page, limit);
      return paginatedResponse(data, total, page, limit);
    },
    {
      params: t.Object({
        id: t.String({ format: "uuid" }),
      }),
      query: paginationQuerySchema,
      detail: {
        tags: ["Event"],
        summary: "List booth sessions for an event",
        description: "Retrieves all booth sessions linked to a specific event. Requires booth:read permission and event viewer access.",
        security: [{ bearerAuth: [] }],
      },
    }
  );
