import { db } from "../db";
import { events, eventUsers, users } from "../db/schema";
import { eq, and, or, sql } from "drizzle-orm";

export class EventService {
  /**
   * Creates an event and automatically maps the creator as the 'owner' in eventUsers.
   */
  async createEvent(
    userId: string,
    data: {
      name: string;
      description?: string | null;
      location?: string | null;
      startTime: Date;
      endTime: Date;
      clientName?: string | null;
    }
  ) {
    return await db.transaction(async (tx) => {
      const inserted = await tx
        .insert(events)
        .values({
          name: data.name,
          description: data.description || null,
          location: data.location || null,
          startTime: data.startTime,
          endTime: data.endTime,
          clientName: data.clientName || null,
          createdBy: userId,
          updatedBy: userId,
        })
        .returning();

      const newEvent = inserted[0];
      if (!newEvent) {
        throw new Error("Failed to create event");
      }

      await tx
        .insert(eventUsers)
        .values({
          eventsId: newEvent.eventsId,
          usersId: userId,
          accessType: "owner",
          createdBy: userId,
          updatedBy: userId,
        });

      return newEvent;
    });
  }

  /**
   * Lists all events that the user is the creator of, or has an access mapping for.
   */
  async getEventsForUser(userId: string, page: number, limit: number) {
    const offset = (page - 1) * limit;

    const data = await db
      .selectDistinct({
        eventsId: events.eventsId,
        name: events.name,
        description: events.description,
        location: events.location,
        startTime: events.startTime,
        endTime: events.endTime,
        status: events.status,
        clientName: events.clientName,
        createdAt: events.createdAt,
        updatedAt: events.updatedAt,
        createdBy: events.createdBy,
      })
      .from(events)
      .leftJoin(eventUsers, eq(events.eventsId, eventUsers.eventsId))
      .where(
        or(
          eq(events.createdBy, userId),
          eq(eventUsers.usersId, userId)
        )
      )
      .limit(limit)
      .offset(offset);

    const [countResult] = await db
      .select({
        count: sql<number>`count(distinct ${events.eventsId})`
      })
      .from(events)
      .leftJoin(eventUsers, eq(events.eventsId, eventUsers.eventsId))
      .where(
        or(
          eq(events.createdBy, userId),
          eq(eventUsers.usersId, userId)
        )
      );

    const total = countResult?.count || 0;
    return { data, total };
  }

  /**
   * Retrieves single event by ID.
   */
  async getEventById(eventId: string) {
    const list = await db
      .select()
      .from(events)
      .where(eq(events.eventsId, eventId))
      .limit(1);
    return list[0] || null;
  }

  /**
   * Updates an event's metadata.
   */
  async updateEvent(
    eventId: string,
    data: Partial<{
      name: string;
      description: string | null;
      location: string | null;
      startTime: Date;
      endTime: Date;
      status: string;
      clientName: string | null;
    }>,
    userId: string
  ) {
    const updated = await db
      .update(events)
      .set({
        ...data,
        updatedBy: userId,
        updatedAt: new Date(),
      })
      .where(eq(events.eventsId, eventId))
      .returning();
    return updated[0] || null;
  }

  /**
   * Deletes an event.
   */
  async deleteEvent(eventId: string) {
    const deleted = await db
      .delete(events)
      .where(eq(events.eventsId, eventId))
      .returning();
    return deleted[0] || null;
  }

  /**
   * Maps/updates a user assignment to an event.
   */
  async assignUserToEvent(
    eventId: string,
    targetUserId: string,
    accessType: "owner" | "editor" | "viewer",
    creatorUserId: string
  ) {
    const inserted = await db
      .insert(eventUsers)
      .values({
        eventsId: eventId,
        usersId: targetUserId,
        accessType,
        createdBy: creatorUserId,
        updatedBy: creatorUserId,
      })
      .onConflictDoUpdate({
        target: [eventUsers.eventsId, eventUsers.usersId],
        set: {
          accessType,
          updatedAt: new Date(),
          updatedBy: creatorUserId,
        },
      })
      .returning();
    return inserted[0];
  }

  /**
   * Lists all users assigned to a given event.
   */
  async getEventUsers(eventId: string, page: number, limit: number) {
    const offset = (page - 1) * limit;

    const data = await db
      .select({
        usersId: users.usersId,
        username: users.username,
        email: users.email,
        accessType: eventUsers.accessType,
        assignedAt: eventUsers.createdAt,
      })
      .from(eventUsers)
      .innerJoin(users, eq(eventUsers.usersId, users.usersId))
      .where(eq(eventUsers.eventsId, eventId))
      .limit(limit)
      .offset(offset);

    const [countResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(eventUsers)
      .where(eq(eventUsers.eventsId, eventId));

    const total = countResult?.count || 0;
    return { data, total };
  }
}

export const eventService = new EventService();
