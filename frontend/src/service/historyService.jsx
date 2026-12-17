import { db } from "@/service/firebaseConfig";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  startAfter,
  where,
} from "firebase/firestore";

const SEARCH_HISTORY_COLLECTION = "SearchHistory";
const TRIPS_COLLECTION = "AITrips";
const TRIP_SESSION_PREFIX = "planexa_trip_v1_";

const getHistoryCacheKey = (email) =>
  `planexa_search_history_${String(email).toLowerCase()}`;

export const readCachedHistory = (email) => {
  if (!email) return [];
  try {
    const raw = localStorage.getItem(getHistoryCacheKey(email));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeCachedHistory = (email, items) => {
  if (!email) return;
  try {
    localStorage.setItem(getHistoryCacheKey(email), JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
};

export const cacheTripLocally = (tripId, data) => {
  if (!tripId || !data) return;
  try {
    sessionStorage.setItem(`${TRIP_SESSION_PREFIX}${tripId}`, JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
};

const readCachedTrip = (tripId) => {
  if (!tripId) return null;
  try {
    const raw = sessionStorage.getItem(`${TRIP_SESSION_PREFIX}${tripId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const sortNewestFirst = (items) =>
  [...items].sort(
    (a, b) =>
      (Number(b?.createdAt) || Number(b?.id) || 0) -
      (Number(a?.createdAt) || Number(a?.id) || 0)
  );

function mergeSearchEntries(primary = [], secondary = []) {
  const map = new Map();
  for (const item of primary) {
    if (item?.id) map.set(item.id, item);
  }
  for (const item of secondary) {
    if (item?.id && !map.has(item.id)) {
      map.set(item.id, item);
    }
  }
  return sortNewestFirst(Array.from(map.values()));
}

/**
 * Save a searched destination or generated trip to per-email search history.
 */
export const saveSearchHistory = async ({
  userEmail,
  label,
  location = null,
  noOfDays = null,
  budget = null,
  traveler = null,
  tripId = null,
}) => {
  const email = userEmail?.trim()?.toLowerCase();
  const cleanLabel = label?.trim();
  if (!email || !cleanLabel) return null;

  const now = Date.now();
  const entry = {
    id: tripId ? `trip_${tripId}` : `search_${now}`,
    userEmail: email,
    label: cleanLabel,
    location: location || { label: cleanLabel, value: null },
    noOfDays: noOfDays ? Number(noOfDays) : null,
    budget: budget || null,
    traveler: traveler || null,
    tripId: tripId || null,
    createdAt: now,
    searchedAt: new Date(now).toISOString(),
  };

  // Deduplicate unlinked search-only entries for the same destination label
  const cached = readCachedHistory(email);
  const duplicateUnlinked = cached.filter(
    (item) =>
      !item.tripId &&
      !entry.tripId &&
      item.label?.toLowerCase() === cleanLabel.toLowerCase()
  );

  const nextCached = sortNewestFirst([
    entry,
    ...cached.filter(
      (item) =>
        item.id !== entry.id &&
        !duplicateUnlinked.some((dup) => dup.id === item.id)
    ),
  ]).slice(0, 50);

  writeCachedHistory(email, nextCached);

  if (db) {
    try {
      await setDoc(doc(db, SEARCH_HISTORY_COLLECTION, entry.id), entry);
      if (duplicateUnlinked.length > 0) {
        await Promise.all(
          duplicateUnlinked.map((dup) =>
            deleteDoc(doc(db, SEARCH_HISTORY_COLLECTION, dup.id)).catch(() => null)
          )
        );
      }
    } catch (err) {
      console.error("Failed to persist search history:", err);
    }
  }

  return entry;
};

/**
 * Fetch cursor-paginated per-email search history using the composite index
 * (`userEmail ASC, createdAt DESC`), falling back cleanly if the index is pending.
 */
export const getUserSearchHistoryPage = async ({
  userEmail,
  pageSize = 15,
  cursorDoc = null,
}) => {
  const email = userEmail?.trim()?.toLowerCase();
  if (!email) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const cached = !cursorDoc ? readCachedHistory(email) : [];
  if (!db) {
    return {
      items: sortNewestFirst(cached),
      nextCursor: null,
      hasMore: false,
    };
  }

  try {
    const q = query(
      collection(db, SEARCH_HISTORY_COLLECTION),
      where("userEmail", "==", email),
      orderBy("createdAt", "desc"),
      ...(cursorDoc ? [startAfter(cursorDoc)] : []),
      limit(pageSize + 1)
    );
    const snapshot = await getDocs(q);
    const docs = snapshot.docs;
    const hasMore = docs.length > pageSize;
    const pageDocs = hasMore ? docs.slice(0, pageSize) : docs;
    const remoteItems = pageDocs
      .map((docSnap) => docSnap.data())
      .filter((data) => Boolean(data?.id));

    const items = cursorDoc
      ? remoteItems
      : mergeSearchEntries(remoteItems, cached);

    if (!cursorDoc) {
      writeCachedHistory(email, items.slice(0, 50));
    }

    return {
      items,
      nextCursor: pageDocs[pageDocs.length - 1] || null,
      hasMore,
    };
  } catch (err) {
    if (err?.code === "failed-precondition") {
      try {
        const fallbackQuery = query(
          collection(db, SEARCH_HISTORY_COLLECTION),
          where("userEmail", "==", email)
        );
        const snapshot = await getDocs(fallbackQuery);
        const remoteItems = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (data?.id) remoteItems.push(data);
        });
        const merged = mergeSearchEntries(remoteItems, cached);
        writeCachedHistory(email, merged.slice(0, 50));
        return {
          items: merged,
          nextCursor: null,
          hasMore: false,
        };
      } catch (fallbackErr) {
        console.error("Search history fallback failed:", fallbackErr);
      }
    } else {
      console.error("Failed to load search history from Firestore:", err);
    }

    return {
      items: sortNewestFirst(cached),
      nextCursor: null,
      hasMore: false,
    };
  }
};

export const getUserSearchHistory = async (userEmail) => {
  const { items } = await getUserSearchHistoryPage({
    userEmail,
    pageSize: 30,
  });
  return items;
};

export const deleteSearchHistoryItem = async (userEmail, id) => {
  const email = userEmail?.trim()?.toLowerCase();
  if (!email || !id) return;

  const next = readCachedHistory(email).filter((item) => item.id !== id);
  writeCachedHistory(email, next);

  if (db) {
    try {
      await deleteDoc(doc(db, SEARCH_HISTORY_COLLECTION, id));
    } catch (err) {
      console.error("Failed to delete search history item:", err);
    }
  }
};

export const clearUserSearchHistory = async (userEmail) => {
  const email = userEmail?.trim()?.toLowerCase();
  if (!email) return;

  const existing = readCachedHistory(email);
  writeCachedHistory(email, []);

  if (db) {
    try {
      const q = query(
        collection(db, SEARCH_HISTORY_COLLECTION),
        where("userEmail", "==", email)
      );
      const snapshot = await getDocs(q);
      const idsToDelete = new Set(existing.map((i) => i.id));
      snapshot.forEach((docSnap) => idsToDelete.add(docSnap.id));
      await Promise.all(
        Array.from(idsToDelete).map((id) =>
          deleteDoc(doc(db, SEARCH_HISTORY_COLLECTION, id)).catch(() => null)
        )
      );
    } catch (err) {
      console.error("Failed to clear search history:", err);
    }
  }
};

/**
 * Fetch cursor-paginated trips created by a user email (`userEmail ASC, id DESC`),
 * falling back gracefully when Firestore composite indexes have not been built yet.
 */
export const getUserTripsPage = async ({
  userEmail,
  pageSize = 9,
  cursorDoc = null,
}) => {
  const rawEmail = userEmail?.trim();
  if (!rawEmail || !db) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  try {
    const q = query(
      collection(db, TRIPS_COLLECTION),
      where("userEmail", "==", rawEmail),
      orderBy("id", "desc"),
      ...(cursorDoc ? [startAfter(cursorDoc)] : []),
      limit(pageSize + 1)
    );
    const snapshot = await getDocs(q);
    const docs = snapshot.docs;
    const hasMore = docs.length > pageSize;
    const pageDocs = hasMore ? docs.slice(0, pageSize) : docs;
    const items = pageDocs.map((docSnap) => docSnap.data());
    items.forEach((trip) => {
      if (trip?.id) cacheTripLocally(trip.id, trip);
    });

    return {
      items,
      nextCursor: pageDocs[pageDocs.length - 1] || null,
      hasMore,
    };
  } catch (err) {
    if (err?.code === "failed-precondition") {
      const fallbackQuery = query(
        collection(db, TRIPS_COLLECTION),
        where("userEmail", "==", rawEmail)
      );
      const snapshot = await getDocs(fallbackQuery);
      const trips = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data?.id) cacheTripLocally(data.id, data);
        trips.push(data);
      });
      return {
        items: sortNewestFirst(trips),
        nextCursor: null,
        hasMore: false,
      };
    }
    throw err;
  }
};

export const getUserTripsByEmail = async (userEmail) => {
  const { items } = await getUserTripsPage({ userEmail, pageSize: 25 });
  return items;
};

/**
 * Resolve a single trip immediately from loaded memory or sessionStorage cache
 * before falling back to Firestore persistence/network.
 */
export const getTripByIdCached = async (tripId, inMemoryTrips = []) => {
  if (!tripId) return null;

  const fromMemory = inMemoryTrips.find(
    (item) => String(item?.id) === String(tripId)
  );
  if (fromMemory) {
    cacheTripLocally(tripId, fromMemory);
    return fromMemory;
  }

  const fromSession = readCachedTrip(tripId);
  if (fromSession) {
    return fromSession;
  }

  if (!db) return null;

  const docRef = doc(db, TRIPS_COLLECTION, String(tripId));
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) return null;

  const data = docSnap.data();
  cacheTripLocally(tripId, data);
  return data;
};

export const deleteUserTrip = async (tripId) => {
  if (!tripId || !db) return;
  try {
    sessionStorage.removeItem(`${TRIP_SESSION_PREFIX}${tripId}`);
  } catch {
    // Ignore storage errors
  }
  await deleteDoc(doc(db, TRIPS_COLLECTION, String(tripId)));
};
