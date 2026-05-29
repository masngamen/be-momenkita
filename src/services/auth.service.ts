import { db } from "../db";
import { users } from "../db/schema";
import { redis } from "../db/redis";
import { eq } from "drizzle-orm";
import { hashPassword } from "../utils/crypto";

export class AuthService {
  /**
   * Registers a new user.
   */
  async registerUser(email: string, passwordHash: string, username?: string) {
    // Check email uniqueness
    const [existingUser] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existingUser) {
      throw new Error("Email already registered");
    }

    if (username) {
      const [existingUsername] = await db.select().from(users).where(eq(users.username, username)).limit(1);
      if (existingUsername) {
        throw new Error("Username already taken");
      }
    }

    const [newUser] = await db.insert(users)
      .values({
        email,
        passwordHash,
        username: username || null,
        isActive: true,
      })
      .returning({
        usersId: users.usersId,
        username: users.username,
        email: users.email,
        isActive: users.isActive,
        createdAt: users.createdAt,
      });

    return newUser;
  }

  /**
   * Fetches a user record by email.
   */
  async getUserByEmail(email: string) {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return user || null;
  }

  /**
   * Fetches a user record by ID.
   */
  async getUserById(userId: string) {
    const [user] = await db.select().from(users).where(eq(users.usersId, userId)).limit(1);
    return user || null;
  }

  /**
   * Stores a refresh token mapping to userId in Redis with expiration TTL.
   */
  async createSession(userId: string, refreshToken: string, ttlSeconds: number = 604800) {
    const key = `session:${refreshToken}`;
    // SETEX key seconds value
    await redis.setex(key, ttlSeconds, userId);
  }

  /**
   * Validates old refresh token, deletes it, and creates a rotated new session in Redis.
   * Returns userId if successful, null if session invalid or expired.
   */
  async verifyAndRotateSession(oldToken: string, newToken: string, ttlSeconds: number = 604800) {
    const oldKey = `session:${oldToken}`;
    const userId = await redis.get(oldKey);
    
    if (!userId) {
      return null;
    }

    // Delete old token session
    await redis.del(oldKey);

    // Save rotated session
    await this.createSession(userId, newToken, ttlSeconds);
    
    return userId;
  }

  /**
   * Revokes a session (logs out) by deleting the token key in Redis.
   */
  async revokeSession(refreshToken: string) {
    const key = `session:${refreshToken}`;
    await redis.del(key);
  }
}

export const authService = new AuthService();
