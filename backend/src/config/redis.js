import Redis from "ioredis";
import { env } from "./env.js";

let redisClient = null;
let redisReady = false;
let initialized = false;

export function getRedisClient() {
  if (initialized) return redisClient;
  initialized = true;

  if (!env.redisUrl) {
    return null;
  }

  try {
    const usesTls = env.redisUrl.startsWith("rediss://");
    const client = new Redis(env.redisUrl, {
      lazyConnect: true,
      connectTimeout: 4000,
      commandTimeout: 2500,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy(times) {
        if (times > 8) return null;
        return Math.min(times * 500, 5000);
      },
      ...(usesTls ? { tls: { rejectUnauthorized: false } } : {}),
    });

    client.on("ready", () => {
      redisReady = true;
    });

    client.on("close", () => {
      redisReady = false;
    });

    client.on("end", () => {
      redisReady = false;
    });

    client.on("error", (err) => {
      redisReady = false;
      if (env.nodeEnv !== "test") {
        console.warn("Redis unavailable, continuing with L1 memory cache:", err.message);
      }
    });

    client.connect().catch(() => {
      redisReady = false;
    });

    redisClient = client;
  } catch (err) {
    console.warn("Redis initialization skipped:", err?.message || err);
    redisClient = null;
  }

  return redisClient;
}

export function isRedisConnected() {
  return Boolean(redisClient && redisReady && redisClient.status === "ready");
}
