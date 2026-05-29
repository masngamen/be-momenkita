import { db } from "../db";
import { boothSessions } from "../db/schema";
import { eq, sql } from "drizzle-orm";
import { randomBytes } from "crypto";

export type BoothSession = typeof boothSessions.$inferSelect;

export function generateSessionCode(length = 10): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = randomBytes(length);
  let result = "";
  for (let i = 0; i < length; i++) {
    const byte = bytes[i];
    if (byte !== undefined) {
      result += chars[byte % chars.length];
    }
  }
  return result;
}

export class BoothSessionService {
  /**
   * Generates a unique 10-character alphanumeric session code.
   */
  async generateUniqueCode(): Promise<string> {
    const maxRetries = 5;
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      const code = generateSessionCode(10);
      const [existing] = await db
        .select()
        .from(boothSessions)
        .where(eq(boothSessions.sessionCode, code))
        .limit(1);

      if (!existing) {
        return code;
      }
    }
    throw new Error("Failed to generate unique session code after multiple attempts");
  }

  /**
   * Creates a new booth session for an event.
   */
  async createSession(userId: string, eventsId: string, expiresAt?: Date | null) {
    const uniqueCode = await this.generateUniqueCode();
    const inserted = await db
      .insert(boothSessions)
      .values({
        eventsId,
        sessionCode: uniqueCode,
        status: "active",
        expiresAt: expiresAt || null,
        createdBy: userId,
        updatedBy: userId,
      })
      .returning();

    const session = inserted[0];
    if (!session) {
      throw new Error("Failed to create booth session");
    }
    return session;
  }

  /**
   * Lists all booth sessions for an event.
   */
  async getSessionsForEvent(
    eventId: string,
    page: number,
    limit: number
  ): Promise<{ data: BoothSession[]; total: number }> {
    const offset = (page - 1) * limit;

    const list = await db
      .select()
      .from(boothSessions)
      .where(eq(boothSessions.eventsId, eventId))
      .limit(limit)
      .offset(offset);

    const checkedList: BoothSession[] = [];
    for (const session of list) {
      const checkedSession = await this.checkAndHandleExpiration(session);
      checkedList.push(checkedSession);
    }

    const [countResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(boothSessions)
      .where(eq(boothSessions.eventsId, eventId));

    const total = countResult?.count || 0;
    return { data: checkedList, total };
  }

  /**
   * Fetches a session by its ID.
   */
  async getSessionById(id: string): Promise<BoothSession | null> {
    const list = await db
      .select()
      .from(boothSessions)
      .where(eq(boothSessions.boothSessionsId, id))
      .limit(1);

    const session = list[0];
    if (!session) return null;
    return await this.checkAndHandleExpiration(session);
  }

  /**
   * Fetches a session by its code.
   */
  async getSessionByCode(sessionCode: string): Promise<BoothSession | null> {
    const list = await db
      .select()
      .from(boothSessions)
      .where(eq(boothSessions.sessionCode, sessionCode))
      .limit(1);

    const session = list[0];
    if (!session) return null;
    return await this.checkAndHandleExpiration(session);
  }

  /**
   * Updates a session's status.
   */
  async updateSessionStatus(
    id: string,
    status: "active" | "completed" | "expired",
    userId: string
  ): Promise<BoothSession | null> {
    const updated = await db
      .update(boothSessions)
      .set({
        status,
        updatedBy: userId,
        updatedAt: new Date(),
      })
      .where(eq(boothSessions.boothSessionsId, id))
      .returning();

    return updated[0] || null;
  }

  /**
   * Updates a session's details (such as status or expiresAt).
   */
  async updateSession(
    id: string,
    data: Partial<{
      status: "active" | "completed" | "expired";
      expiresAt: Date | null;
    }>,
    userId: string
  ): Promise<BoothSession | null> {
    const updated = await db
      .update(boothSessions)
      .set({
        ...data,
        updatedBy: userId,
        updatedAt: new Date(),
      })
      .where(eq(boothSessions.boothSessionsId, id))
      .returning();

    return updated[0] || null;
  }

  /**
   * Automatically expires a session if its expiresAt timestamp is in the past.
   */
  async checkAndHandleExpiration(session: BoothSession): Promise<BoothSession> {
    if (
      session.status === "active" &&
      session.expiresAt &&
      new Date() > new Date(session.expiresAt)
    ) {
      const updated = await db
        .update(boothSessions)
        .set({
          status: "expired",
          updatedAt: new Date(),
        })
        .where(eq(boothSessions.boothSessionsId, session.boothSessionsId))
        .returning();
      return updated[0] || session;
    }
    return session;
  }
}

export const boothSessionService = new BoothSessionService();
