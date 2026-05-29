import { Elysia } from "elysia";
import { rbacMiddleware } from "./rbac";
import { db } from "../db";
import { events, eventUsers } from "../db/schema";
import { eq, and } from "drizzle-orm";

export const eventAccessMiddleware = new Elysia()
  .use(rbacMiddleware)
  .derive({ as: "global" }, ({ isAuthenticated, set }) => {
    return {
      hasEventAccess: async (
        eventId: string,
        requiredAccess: "owner" | "editor" | "viewer"
      ) => {
        const user = await isAuthenticated();

        // 1. Fetch the event
        const [event] = await db
          .select()
          .from(events)
          .where(eq(events.eventsId, eventId))
          .limit(1);

        if (!event) {
          set.status = 404;
          throw new Error("Event not found");
        }

        // 2. Check if user is the creator of the event (defaults to owner access)
        if (event.createdBy === user.userId) {
          return { user, event, accessType: "owner" as const };
        }

        // 3. Query the user's specific access type on the event
        const [userAccess] = await db
          .select({
            accessType: eventUsers.accessType,
          })
          .from(eventUsers)
          .where(
            and(
              eq(eventUsers.eventsId, eventId),
              eq(eventUsers.usersId, user.userId)
            )
          )
          .limit(1);

        if (!userAccess) {
          set.status = 403;
          throw new Error("Forbidden: Insufficient event access");
        }

        const levels = { owner: 3, editor: 2, viewer: 1 };
        const userLevel = levels[userAccess.accessType as "owner" | "editor" | "viewer"] || 0;
        const requiredLevel = levels[requiredAccess];

        if (userLevel < requiredLevel) {
          set.status = 403;
          throw new Error("Forbidden: Insufficient event access");
        }

        return { user, event, accessType: userAccess.accessType as "owner" | "editor" | "viewer" };
      },
    };
  });

export type EventAccessContext = typeof eventAccessMiddleware;
