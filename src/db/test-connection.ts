import { db } from "./index";
import { sql } from "drizzle-orm";

async function testConnection() {
  console.log("⏳ Testing database connection...");
  try {
    const result = await db.execute(sql`SELECT NOW() as current_time`);
    console.log("✅ Database connection successful!");
    console.log("🕒 Database Server Time:", result[0]?.current_time);
  } catch (error) {
    console.error("❌ Database connection failed:");
    console.error(error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

testConnection();
