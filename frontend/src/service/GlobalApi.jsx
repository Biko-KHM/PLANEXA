import {
  apiClient,
  hasApiBackend,
  resolveBackendUrl,
} from "./apiClient";

const SESSION_CACHE_PREFIX = "planexa_api_cache_v1_";
const MAX_MEMORY_ENTRIES = 180;
const PHOTO_TTL_MS = 1000 * 60 * 60 * 12;
const SEARCH_TTL_MS = 1000 * 60 * 30;

const photoCache = new Map();
const searchCache = new Map();
const inflightRequests = new Map();

function readMemoryCache(store, key) {
  const entry = store.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return undefined;
  }
  store.delete(key);
  store.set(key, entry);
  return entry.value;
}

function writeMemoryCache(store, key, value, ttlMs) {
  if (store.has(key)) {
    store.delete(key);
  } else if (store.size >= MAX_MEMORY_ENTRIES) {
    const oldest = store.keys().next().value;
    if (oldest !== undefined) store.delete(oldest);
  }
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
}

function readSessionCache(key) {
  try {
    const raw = sessionStorage.getItem(`${SESSION_CACHE_PREFIX}${key}`);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    if (!parsed || Date.now() > parsed.expiresAt) {
      sessionStorage.removeItem(`${SESSION_CACHE_PREFIX}${key}`);
      return undefined;
    }
    return parsed.value;
  } catch {
    return undefined;
  }
}

function writeSessionCache(key, value, ttlMs) {
  try {
    sessionStorage.setItem(
      `${SESSION_CACHE_PREFIX}${key}`,
      JSON.stringify({ value, expiresAt: Date.now() + ttlMs })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export const hasMapboxToken = () => hasApiBackend();

/**
 * Search destination suggestions via backend Mapbox Geocoding API v6 proxy
 * with in-memory TTL caching and request deduplication.
 */
export const searchPlaces = async (query, signal) => {
  const trimmed = query?.trim();
  if (!trimmed || !hasApiBackend()) return [];

  const cacheKey = `search:${trimmed.toLowerCase()}`;
  const memHit = readMemoryCache(searchCache, cacheKey);
  if (memHit !== undefined) return memHit;

  const sessionHit = readSessionCache(cacheKey);
  if (sessionHit !== undefined) {
    writeMemoryCache(searchCache, cacheKey, sessionHit, SEARCH_TTL_MS);
    return sessionHit;
  }

  const resp = await apiClient.get("/api/places/search", {
    signal,
    params: { q: trimmed },
  });

  const features = resp?.data?.features || [];
  if (features.length > 0) {
    writeMemoryCache(searchCache, cacheKey, features, SEARCH_TTL_MS);
    writeSessionCache(cacheKey, features, SEARCH_TTL_MS);
  }
  return features;
};

/**
 * Geocode a single place name to coordinates via backend Mapbox Geocoding v6 proxy.
 */
export const geocodePlace = async (query) => {
  const trimmed = query?.trim();
  if (!trimmed || !hasApiBackend()) return null;

  const cacheKey = `geocode:${trimmed.toLowerCase()}`;
  const memHit = readMemoryCache(searchCache, cacheKey);
  if (memHit !== undefined) return memHit;

  if (inflightRequests.has(cacheKey)) {
    return inflightRequests.get(cacheKey);
  }

  const promise = (async () => {
    try {
      const resp = await apiClient.get("/api/places/geocode", {
        params: { q: trimmed },
      });
      const loc = resp?.data?.location || null;
      if (loc) {
        writeMemoryCache(searchCache, cacheKey, loc, PHOTO_TTL_MS);
      }
      return loc;
    } catch {
      return null;
    } finally {
      inflightRequests.delete(cacheKey);
    }
  })();

  inflightRequests.set(cacheKey, promise);
  return promise;
};

export const parseGeoCoordinates = (geoCoordinates) => {
  if (!geoCoordinates || geoCoordinates === "None") return null;

  if (typeof geoCoordinates === "object") {
    const lat = Number(geoCoordinates.lat);
    const lng = Number(geoCoordinates.lng);
    if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };
    return null;
  }

  if (typeof geoCoordinates === "string") {
    const parts = geoCoordinates.split(",").map((p) => Number(p.trim()));
    if (
      parts.length === 2 &&
      Number.isFinite(parts[0]) &&
      Number.isFinite(parts[1])
    ) {
      return { lat: parts[0], lng: parts[1] };
    }
  }
  return null;
};

export const getMapboxStaticImageUrl = (lng, lat) => {
  if (!hasApiBackend() || !Number.isFinite(lng) || !Number.isFinite(lat)) {
    return "";
  }
  return resolveBackendUrl(`/api/places/static-map?lng=${lng}&lat=${lat}`);
};

/**
 * Resolve a photo for a destination, hotel, or attraction via backend API
 * with L1 memory + sessionStorage caching and single-flight request deduplication.
 */
export const getPlacePhotoUrl = async (
  query,
  geoCoordinates = null,
  kind = "place"
) => {
  const cacheKey = `photo:${kind}|${(query || "").trim().toLowerCase()}|${
    typeof geoCoordinates === "string"
      ? geoCoordinates.trim()
      : JSON.stringify(geoCoordinates || "")
  }`;

  const memHit = readMemoryCache(photoCache, cacheKey);
  if (memHit !== undefined) return memHit;

  const sessionHit = readSessionCache(cacheKey);
  if (sessionHit !== undefined) {
    writeMemoryCache(photoCache, cacheKey, sessionHit, PHOTO_TTL_MS);
    return sessionHit;
  }

  if (!hasApiBackend()) {
    return "/placeholder.jpg";
  }

  if (inflightRequests.has(cacheKey)) {
    return inflightRequests.get(cacheKey);
  }

  const promise = (async () => {
    try {
      const coords = parseGeoCoordinates(geoCoordinates);
      const resp = await apiClient.get("/api/places/photo", {
        params: {
          q: query || "",
          kind,
          ...(coords ? { lat: coords.lat, lng: coords.lng } : {}),
        },
      });
      const rawUrl = resp?.data?.url;
      const finalUrl = rawUrl ? resolveBackendUrl(rawUrl) : "/placeholder.jpg";
      if (rawUrl) {
        writeMemoryCache(photoCache, cacheKey, finalUrl, PHOTO_TTL_MS);
        writeSessionCache(cacheKey, finalUrl, PHOTO_TTL_MS);
      }
      return finalUrl;
    } catch {
      return "/placeholder.jpg";
    } finally {
      inflightRequests.delete(cacheKey);
    }
  })();

  inflightRequests.set(cacheKey, promise);
  return promise;
};
