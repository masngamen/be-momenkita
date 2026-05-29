import Redis from "ioredis";

const getRedisUrl = () => {
  if (process.env.REDIS_URL) return process.env.REDIS_URL;
  const host = process.env.REDIS_HOST || "localhost";
  const port = parseInt(process.env.REDIS_PORT || "6379", 10);
  const password = process.env.REDIS_PASSWORD || undefined;
  const db = parseInt(process.env.REDIS_NUMBER || "0", 10);

  if (password) {
    return `redis://default:${password}@${host}:${port}/${db}`;
  }
  return `redis://${host}:${port}/${db}`;
};

export const redis = new Redis(getRedisUrl(), {
  maxRetriesPerRequest: null,
});

redis.on("connect", () => {
  console.log("💾 Redis connection established successfully!");
});

redis.on("error", (err) => {
  console.error("❌ Redis connection error:", err);
});
