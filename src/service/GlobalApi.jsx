import axios from "axios";

const MAPBOX_GEOCODE_URL = "https://api.mapbox.com/search/geocode/v6/forward";
const WIKIPEDIA_API_URL = "https://en.wikipedia.org/w/api.php";

const photoCache = new Map();

const NON_PLACE_DESC_REGEX =
  /\b(born \d{4}|actor|actress|singer|musician|rapper|songwriter|politician|footballer|cricketer|athlete|player|writer|author|novelist|poet|model|director|youtuber|influencer|film|movie|album|song|single|tv series|television series|episode|comic|video game)\b/i;

const HOTEL_HINT_REGEX =
  /\b(hotel|resort|inn|hostel|lodge|palace|suites|apartments|motel|villa|guesthouse|accommodation|building|tower)\b/i;

const NON_PHOTO_IMAGE_REGEX =
  /(\.svg|locator|location_map|map_of_|_map[._-]|relief_map|topographic|flag_of_|coat_of_arms|emblem|seal_of_|logo)/i;

export const getMapboxToken = () => {
  const token = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN?.trim();
  if (!token || token === "''") return "";
  return token;
};

export const hasMapboxToken = () => Boolean(getMapboxToken());

/**
 * Search destination suggestions using Mapbox Geocoding API v6.
 */
export const searchPlaces = async (query, signal) => {
  const trimmed = query?.trim();
  const token = getMapboxToken();
  if (!trimmed || !token) return [];

  const resp = await axios.get(MAPBOX_GEOCODE_URL, {
    signal,
    params: {
      q: trimmed,
      autocomplete: true,
      limit: 6,
      types: "place,locality,region,country,district,neighborhood",
      access_token: token,
    },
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
};

/**
 * Geocode a single place name to coordinates via Mapbox Geocoding API v6.
 */
export const geocodePlace = async (query) => {
  const trimmed = query?.trim();
  const token = getMapboxToken();
  if (!trimmed || !token) return null;

  try {
    const resp = await axios.get(MAPBOX_GEOCODE_URL, {
      params: {
        q: trimmed,
        limit: 1,
        access_token: token,
      },
    });
    const feature = resp?.data?.features?.[0];
    const coords = feature?.geometry?.coordinates;
    if (!coords || coords.length < 2) return null;

    const props = feature?.properties || {};
    return {
      label: props.full_address || props.name_preferred || props.name || trimmed,
      value: {
        lat: coords[1],
        lng: coords[0],
      },
    };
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
  const token = getMapboxToken();
  if (!token || !Number.isFinite(lng) || !Number.isFinite(lat)) return "";
  return `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/pin-s+f97316(${lng},${lat})/${lng},${lat},13,0/800x500@2x?access_token=${token}`;
};

const getWikipediaThumbnail = async (query, kind = "place") => {
  const trimmed = query?.trim();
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
        origin: "*",
      },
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

    const photoFirst = validUrls.find((url) => /\.(jpe?g|webp)(\?|$)/i.test(url));
    return photoFirst || validUrls[0] || "";
  } catch {
    return "";
  }
};

/**
 * Resolve a photo for a destination, hotel, or attraction:
 * 1) Wikipedia thumbnail (filtered to avoid non-place / portrait mismatches)
 * 2) Mapbox Static Images map pin using provided geoCoordinates or Mapbox geocoding
 * 3) Local "/placeholder.jpg" fallback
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

  let resolved = await getWikipediaThumbnail(query, kind);

  if (!resolved && hasMapboxToken()) {
    let coords = parseGeoCoordinates(geoCoordinates);
    if (!coords && query) {
      const geocoded = await geocodePlace(query);
      coords = geocoded?.value || null;
    }
    if (coords) {
      resolved = getMapboxStaticImageUrl(coords.lng, coords.lat);
    }
  }

  const finalUrl = resolved || "/placeholder.jpg";
  photoCache.set(cacheKey, finalUrl);
  return finalUrl;
};
