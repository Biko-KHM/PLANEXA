import {
  apiClient,
  hasApiBackend,
  resolveBackendUrl,
} from "./apiClient";

const photoCache = new Map();

export const hasMapboxToken = () => hasApiBackend();

/**
 * Search destination suggestions via backend Mapbox Geocoding API v6 proxy.
 */
export const searchPlaces = async (query, signal) => {
  const trimmed = query?.trim();
  if (!trimmed || !hasApiBackend()) return [];

  const resp = await apiClient.get("/api/places/search", {
    signal,
    params: { q: trimmed },
  });

  return resp?.data?.features || [];
};

/**
 * Geocode a single place name to coordinates via backend Mapbox Geocoding v6 proxy.
 */
export const geocodePlace = async (query) => {
  const trimmed = query?.trim();
  if (!trimmed || !hasApiBackend()) return null;

  try {
    const resp = await apiClient.get("/api/places/geocode", {
      params: { q: trimmed },
    });
    return resp?.data?.location || null;
  } catch {
    return null;
  }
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
 * Resolve a photo for a destination, hotel, or attraction via backend API.
 */
export const getPlacePhotoUrl = async (
  query,
  geoCoordinates = null,
  kind = "place"
) => {
  const cacheKey = `${kind}|${query || ""}|${
    typeof geoCoordinates === "string"
      ? geoCoordinates
      : JSON.stringify(geoCoordinates || "")
  }`;
  if (photoCache.has(cacheKey)) {
    return photoCache.get(cacheKey);
  }

  if (!hasApiBackend()) {
    return "/placeholder.jpg";
  }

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
    photoCache.set(cacheKey, finalUrl);
    return finalUrl;
  } catch {
    return "/placeholder.jpg";
  }
};
