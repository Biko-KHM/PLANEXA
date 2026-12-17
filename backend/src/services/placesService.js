import axios from "axios";
import { env } from "../config/env.js";
import { withBinaryCache, withCache } from "./cacheService.js";

const MAPBOX_GEOCODE_URL = "https://api.mapbox.com/search/geocode/v6/forward";
const WIKIPEDIA_API_URL = "https://en.wikipedia.org/w/api.php";

const SEARCH_TTL_SECONDS = 60 * 60 * 6;
const GEOCODE_TTL_SECONDS = 60 * 60 * 24 * 7;
const PHOTO_TTL_SECONDS = 60 * 60 * 24;
const STATIC_MAP_TTL_SECONDS = 60 * 60 * 24 * 7;

const NON_PLACE_DESC_REGEX =
  /\b(born \d{4}|actor|actress|singer|musician|rapper|songwriter|politician|footballer|cricketer|athlete|player|writer|author|novelist|poet|model|director|youtuber|influencer|film|movie|album|song|single|tv series|television series|episode|comic|video game)\b/i;

const HOTEL_HINT_REGEX =
  /\b(hotel|resort|inn|hostel|lodge|palace|suites|apartments|motel|villa|guesthouse|accommodation|building|tower)\b/i;

const NON_PHOTO_IMAGE_REGEX =
  /(\.svg|locator|location_map|map_of_|_map[._-]|relief_map|topographic|flag_of_|coat_of_arms|emblem|seal_of_|logo)/i;

export function hasMapboxConfigured() {
  return Boolean(env.mapboxToken);
}

export async function searchPlaces(query) {
  const trimmed = String(query || "").trim();
  if (!trimmed || !env.mapboxToken) {
    return { value: [], cacheStatus: "BYPASS", source: "origin" };
  }

  const normalizedKey = `places:search:v1:${trimmed.toLowerCase()}`;
  return withCache(
    normalizedKey,
    SEARCH_TTL_SECONDS,
    async () => {
      const resp = await axios.get(MAPBOX_GEOCODE_URL, {
        params: {
          q: trimmed,
          autocomplete: true,
          limit: 6,
          types: "place,locality,region,country,district,neighborhood",
          access_token: env.mapboxToken,
        },
        timeout: 10000,
      });

      const features = resp?.data?.features || [];
      return features.map((feature) => {
        const props = feature?.properties || {};
        const coords = feature?.geometry?.coordinates || [];
        const label =
          props.full_address ||
          props.name_preferred ||
          props.name ||
          "Unknown location";

        return {
          id: feature.id,
          label,
          name: props.name_preferred || props.name || label,
          context: props.place_formatted || "",
          value: {
            lat: coords[1],
            lng: coords[0],
          },
        };
      });
    },
    { shouldCache: (items) => Array.isArray(items) && items.length > 0 }
  );
}

export async function geocodePlace(query) {
  const trimmed = String(query || "").trim();
  if (!trimmed || !env.mapboxToken) {
    return { value: null, cacheStatus: "BYPASS", source: "origin" };
  }

  const normalizedKey = `places:geocode:v1:${trimmed.toLowerCase()}`;
  return withCache(
    normalizedKey,
    GEOCODE_TTL_SECONDS,
    async () => {
      try {
        const resp = await axios.get(MAPBOX_GEOCODE_URL, {
          params: {
            q: trimmed,
            limit: 1,
            access_token: env.mapboxToken,
          },
          timeout: 10000,
        });

        const feature = resp?.data?.features?.[0];
        const coords = feature?.geometry?.coordinates;
        if (!coords || coords.length < 2) return null;

        const props = feature?.properties || {};
        return {
          label:
            props.full_address || props.name_preferred || props.name || trimmed,
          value: {
            lat: coords[1],
            lng: coords[0],
          },
        };
      } catch {
        return null;
      }
    },
    { shouldCache: (val) => Boolean(val?.value) }
  );
}

export function parseCoordinates(lat, lng) {
  const parsedLat = Number(lat);
  const parsedLng = Number(lng);
  if (
    !Number.isFinite(parsedLat) ||
    !Number.isFinite(parsedLng) ||
    parsedLat < -90 ||
    parsedLat > 90 ||
    parsedLng < -180 ||
    parsedLng > 180
  ) {
    return null;
  }
  return { lat: parsedLat, lng: parsedLng };
}

async function getWikipediaThumbnail(query, kind = "place") {
  const trimmed = String(query || "").trim();
  if (!trimmed) return "";

  const searchTerm =
    kind === "hotel" && !HOTEL_HINT_REGEX.test(trimmed)
      ? `${trimmed} hotel`
      : trimmed;

  try {
    const resp = await axios.get(WIKIPEDIA_API_URL, {
      params: {
        action: "query",
        generator: "search",
        gsrsearch: searchTerm,
        gsrlimit: 6,
        prop: "pageimages|description",
        piprop: "thumbnail",
        pithumbsize: 1000,
        format: "json",
      },
      headers: {
        "User-Agent": "Planexa/1.0 (https://github.com/Biko-KHM/PLANEXA)",
      },
      timeout: 10000,
    });

    const pages = Object.values(resp?.data?.query?.pages || {}).sort(
      (a, b) => (a.index ?? 99) - (b.index ?? 99)
    );

    const validUrls = [];
    for (const page of pages) {
      const src = page?.thumbnail?.source;
      if (!src || NON_PHOTO_IMAGE_REGEX.test(src)) continue;

      const titleAndDesc = `${page?.title || ""} ${page?.description || ""}`;
      if (NON_PLACE_DESC_REGEX.test(page?.description || "")) continue;
      if (kind === "hotel" && !HOTEL_HINT_REGEX.test(titleAndDesc)) continue;

      validUrls.push(src);
    }

    const photoFirst = validUrls.find((url) =>
      /\.(jpe?g|webp)(\?|$)/i.test(url)
    );
    return photoFirst || validUrls[0] || "";
  } catch {
    return "";
  }
}

export async function resolvePlacePhoto({ query, lat, lng, kind = "place" }) {
  const trimmedQuery = String(query || "").trim();
  const parsedCoords =
    lat !== undefined && lng !== undefined && lat !== "" && lng !== ""
      ? parseCoordinates(lat, lng)
      : null;

  const cacheKey = `places:photo:v1:${kind}:${trimmedQuery.toLowerCase()}:${
    parsedCoords ? `${parsedCoords.lat.toFixed(4)},${parsedCoords.lng.toFixed(4)}` : ""
  }`;

  return withCache(
    cacheKey,
    PHOTO_TTL_SECONDS,
    async () => {
      let url = await getWikipediaThumbnail(trimmedQuery, kind);
      let isMapFallback = false;

      if (!url && env.mapboxToken) {
        let coords = parsedCoords;
        if (!coords && trimmedQuery) {
          const geocodedResult = await geocodePlace(trimmedQuery);
          coords = geocodedResult?.value?.value || null;
        }
        if (coords) {
          url = `/api/places/static-map?lng=${coords.lng}&lat=${coords.lat}`;
          isMapFallback = true;
        }
      }

      return {
        url: url || null,
        isMapFallback,
      };
    },
    { shouldCache: (val) => Boolean(val?.url) }
  );
}

export async function fetchStaticMapImage(lat, lng) {
  if (!env.mapboxToken) {
    return { value: null, cacheStatus: "BYPASS", source: "origin" };
  }
  const coords = parseCoordinates(lat, lng);
  if (!coords) {
    return { value: null, cacheStatus: "BYPASS", source: "origin" };
  }

  const cacheKey = `places:map:v1:${coords.lng.toFixed(4)},${coords.lat.toFixed(4)}`;
  return withBinaryCache(cacheKey, STATIC_MAP_TTL_SECONDS, async () => {
    const mapboxUrl = `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/pin-s+f97316(${coords.lng},${coords.lat})/${coords.lng},${coords.lat},13,0/800x500@2x?access_token=${env.mapboxToken}`;
    const resp = await axios.get(mapboxUrl, {
      responseType: "arraybuffer",
      timeout: 12000,
    });

    return {
      buffer: Buffer.from(resp.data),
      contentType: resp.headers["content-type"] || "image/png",
    };
  });
}
