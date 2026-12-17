import { db } from "@/service/firebaseConfig";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";

const SEARCH_HISTORY_COLLECTION = "SearchHistory";
const TRIPS_COLLECTION = "AITrips";

const getHistoryCacheKey = (email) =>
  `planexa_search_history_${String(email).toLowerCase()}`;

const readCachedHistory = (email) => {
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

const sortNewestFirst = (items) =>
  [...items].sort(
    (a, b) =>
      (Number(b?.createdAt) || Number(b?.id) || 0) -
      (Number(a?.createdAt) || Number(a?.id) || 0)
  );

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
      await Promise.all(
        duplicateUnlinked.map((dup) =>
          deleteDoc(doc(db, SEARCH_HISTORY_COLLECTION, dup.id)).catch(() => null)
        )
      );
    } catch (err) {
      console.error("Failed to persist search history:", err);
    }
  }

  return entry;
};

/**
 * Fetch per-email search history from Firestore (and merge with local cache).
 * Queries only `where("userEmail", "==", ...)` so no composite Firestore index is required.
 */
export const getUserSearchHistory = async (userEmail) => {
  const email = userEmail?.trim()?.toLowerCase();
  if (!email) return [];

  const cached = readCachedHistory(email);
  if (!db) return sortNewestFirst(cached);

  try {
    const q = query(
      collection(db, SEARCH_HISTORY_COLLECTION),
      where("userEmail", "==", email)
    );
    const snapshot = await getDocs(q);
    const remoteMap = new Map();
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data?.id) remoteMap.set(data.id, data);
    });

    for (const item of cached) {
      if (item?.id && !remoteMap.has(item.id)) {
        remoteMap.set(item.id, item);
      }
    }

    const merged = sortNewestFirst(Array.from(remoteMap.values()));
    writeCachedHistory(email, merged.slice(0, 50));
    return merged;
  } catch (err) {
    console.error("Failed to load search history from Firestore:", err);
    return sortNewestFirst(cached);
  }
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
 * Fetch all trips created by a user email, sorted newest first.
 */
export const getUserTripsByEmail = async (userEmail) => {
  const rawEmail = userEmail?.trim();
  if (!rawEmail || !db) return [];

  const q = query(
    collection(db, TRIPS_COLLECTION),
    where("userEmail", "==", rawEmail)
  );
  const snapshot = await getDocs(q);
  const trips = [];
  snapshot.forEach((docSnap) => {
    trips.push(docSnap.data());
  });
  return sortNewestFirst(trips);
};

export const deleteUserTrip = async (tripId) => {
  if (!tripId || !db) return;
  await deleteDoc(doc(db, TRIPS_COLLECTION, String(tripId)));
};
