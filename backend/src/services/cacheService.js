import { getRedisClient, isRedisConnected } from "../config/redis.js";

const MAX_L1_ENTRIES = 350;
const KEY_PREFIX = "planexa:";

const l1Store = new Map();
const inflightRequests = new Map();

const metrics = {
  l1Hits: 0,
  redisHits: 0,
  misses: 0,
};

const redisClient = getRedisClient();

function readL1(key) {
  const entry = l1Store.get(key);
  if (!entry) return undefined;

  if (Date.now() > entry.expiresAt) {
    l1Store.delete(key);
    return undefined;
  }

  // Promote key to most-recently-used position
  l1Store.delete(key);
  l1Store.set(key, entry);
  return entry.value;
}

function writeL1(key, value, ttlSeconds) {
  if (l1Store.has(key)) {
    l1Store.delete(key);
  } else if (l1Store.size >= MAX_L1_ENTRIES) {
    const oldestKey = l1Store.keys().next().value;
    if (oldestKey !== undefined) {
      l1Store.delete(oldestKey);
    }
  }

  l1Store.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

async function readRedisJson(fullKey) {
  if (!isRedisConnected()) return undefined;
  try {
    const raw = await redisClient.get(fullKey);
    if (!raw) return undefined;
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

async function writeRedisJson(fullKey, value, ttlSeconds) {
  if (!isRedisConnected()) return;
  try {
    await redisClient.set(fullKey, JSON.stringify(value), "EX", ttlSeconds);
  } catch {
    // Non-blocking fallback: L1 remains populated even if Redis write fails
  }
}

export async function withCache(
  key,
  ttlSeconds,
  fetcher,
  { shouldCache = (val) => val !== undefined && val !== null } = {}
) {
  const fullKey = `${KEY_PREFIX}${key}`;

  const l1Val = readL1(fullKey);
  if (l1Val !== undefined) {
    metrics.l1Hits += 1;
    return { value: l1Val, cacheStatus: "HIT", source: "l1" };
  }

  const redisVal = await readRedisJson(fullKey);
  if (redisVal !== undefined) {
    metrics.redisHits += 1;
    writeL1(fullKey, redisVal, Math.min(ttlSeconds, 1800));
    return { value: redisVal, cacheStatus: "HIT", source: "redis" };
  }

  if (inflightRequests.has(fullKey)) {
    const value = await inflightRequests.get(fullKey);
    return { value, cacheStatus: "HIT", source: "coalesced" };
  }

  metrics.misses += 1;
  const promise = (async () => {
    const freshValue = await fetcher();
    if (shouldCache(freshValue)) {
      writeL1(fullKey, freshValue, ttlSeconds);
      void writeRedisJson(fullKey, freshValue, ttlSeconds);
    }
    return freshValue;
  })();

  inflightRequests.set(fullKey, promise);
  try {
    const value = await promise;
    return { value, cacheStatus: "MISS", source: "origin" };
  } finally {
    inflightRequests.delete(fullKey);
  }
}

export async function withBinaryCache(key, ttlSeconds, fetcher) {
  const result = await withCache(
    key,
    ttlSeconds,
    async () => {
      const asset = await fetcher();
      if (!asset?.buffer) return null;
      return {
        base64: asset.buffer.toString("base64"),
        contentType: asset.contentType || "image/png",
      };
    },
    { shouldCache: (val) => Boolean(val?.base64) }
  );

  if (!result.value) {
    return { value: null, cacheStatus: result.cacheStatus, source: result.source };
  }

  return {
    value: {
      buffer: Buffer.from(result.value.base64, "base64"),
      contentType: result.value.contentType,
    },
    cacheStatus: result.cacheStatus,
    source: result.source,
  };
}

export function getCacheStats() {
  return {
    layer: isRedisConnected() ? "redis+memory" : "memory",
    redisConfigured: Boolean(redisClient),
    redisConnected: isRedisConnected(),
    l1Entries: l1Store.size,
    l1Hits: metrics.l1Hits,
    redisHits: metrics.redisHits,
    misses: metrics.misses,
    inflight: inflightRequests.size,
  };
}
