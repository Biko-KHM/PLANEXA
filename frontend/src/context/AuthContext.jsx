import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { googleLogout, useGoogleLogin } from "@react-oauth/google";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import axios from "axios";
import { toast } from "sonner";
import { AuthContext } from "@/context/auth-context";
import { auth } from "@/service/firebaseConfig";
import {
  clearUserSearchHistory,
  deleteSearchHistoryItem,
  deleteUserTrip,
  getUserSearchHistoryPage,
  getUserTripsPage,
  readCachedHistory,
  saveSearchHistory,
} from "@/service/historyService";

const TRIPS_PAGE_SIZE = 9;
const HISTORY_PAGE_SIZE = 15;

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const THEME_STORAGE_KEY = "planexa_theme";

const readStoredTheme = () => {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) || "light";
  } catch {
    return "light";
  }
};

const mapFirebaseAuthError = (err) => {
  const code = err?.code || "";
  if (
    code === "auth/invalid-credential" ||
    code === "auth/wrong-password" ||
    code === "auth/user-not-found"
  ) {
    return "Incorrect email or password.";
  }
  if (code === "auth/email-already-in-use") {
    return "An account with this email already exists. Try logging in instead.";
  }
  if (code === "auth/invalid-email") {
    return "Please enter a valid email address.";
  }
  if (code === "auth/weak-password") {
    return "Password must be at least 6 characters long.";
  }
  if (code === "auth/too-many-requests") {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (
    code === "auth/operation-not-allowed" ||
    code === "auth/configuration-not-found"
  ) {
    return "Enable Email/Password in Firebase Authentication -> Sign-in method, or continue with Google.";
  }
  return "Could not complete email authentication. Please try again.";
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [openAuthDialog, setOpenAuthDialog] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [userTrips, setUserTrips] = useState([]);
  const [hasMoreTrips, setHasMoreTrips] = useState(false);
  const [loadingMoreTrips, setLoadingMoreTrips] = useState(false);
  const [hasMoreHistory, setHasMoreHistory] = useState(false);
  const [loadingMoreHistory, setLoadingMoreHistory] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem("planexa_sidebar_collapsed") === "true"
  );
  const [theme, setThemeState] = useState(readStoredTheme);

  const afterLoginCallbackRef = useRef(null);
  const tripsCursorRef = useRef(null);
  const historyCursorRef = useRef(null);

  useEffect(() => {
    const favicon =
      document.querySelector("link[rel='icon']") ||
      document.createElement("link");
    favicon.rel = "icon";
    favicon.type = "image/png";
    favicon.href = "/favicon-32x32.png";
    document.head.appendChild(favicon);

    document.documentElement.classList.add("transition-colors", "duration-700");

    const applyResolvedTheme = () => {
      if (theme === "dark") {
        document.documentElement.classList.add("dark");
      } else if (theme === "light") {
        document.documentElement.classList.remove("dark");
      } else {
        const systemDark = window.matchMedia(
          "(prefers-color-scheme: dark)"
        ).matches;
        if (systemDark) document.documentElement.classList.add("dark");
        else document.documentElement.classList.remove("dark");
      }
    };

    applyResolvedTheme();

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      if (theme === "system") applyResolvedTheme();
    };
    mediaQuery.addEventListener("change", onSystemChange);
    return () => mediaQuery.removeEventListener("change", onSystemChange);
  }, [theme]);

  const setTheme = useCallback((nextTheme) => {
    setThemeState((prev) => {
      const resolved =
        typeof nextTheme === "function" ? nextTheme(prev) : nextTheme;
      try {
        localStorage.setItem(THEME_STORAGE_KEY, resolved);
      } catch {
        // Ignore storage errors
      }
      return resolved;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const currentlyDark =
        prev === "dark" ||
        (prev === "system" &&
          window.matchMedia("(prefers-color-scheme: dark)").matches);
      return currentlyDark ? "light" : "dark";
    });
  }, [setTheme]);

  const refreshUserData = useCallback(async (targetEmail = null) => {
    const email = targetEmail || readStoredUser()?.email;
    if (!email) {
      setSearchHistory([]);
      setUserTrips([]);
      setHasMoreTrips(false);
      setHasMoreHistory(false);
      tripsCursorRef.current = null;
      historyCursorRef.current = null;
      return;
    }

    const cachedHistory = readCachedHistory(email);
    if (cachedHistory.length > 0) {
      setSearchHistory(cachedHistory);
    }

    setDataLoading(true);
    try {
      const [historyPage, tripsPage] = await Promise.all([
        getUserSearchHistoryPage({
          userEmail: email,
          pageSize: HISTORY_PAGE_SIZE,
        }),
        getUserTripsPage({ userEmail: email, pageSize: TRIPS_PAGE_SIZE }),
      ]);
      setSearchHistory(historyPage.items);
      historyCursorRef.current = historyPage.nextCursor;
      setHasMoreHistory(historyPage.hasMore);

      setUserTrips(tripsPage.items);
      tripsCursorRef.current = tripsPage.nextCursor;
      setHasMoreTrips(tripsPage.hasMore);
    } catch (err) {
      console.error("Failed to refresh user data:", err);
    } finally {
      setDataLoading(false);
    }
  }, []);

  const loadMoreTrips = useCallback(async () => {
    const email = user?.email;
    if (!email || !hasMoreTrips || loadingMoreTrips || !tripsCursorRef.current) {
      return;
    }
    setLoadingMoreTrips(true);
    try {
      const page = await getUserTripsPage({
        userEmail: email,
        pageSize: TRIPS_PAGE_SIZE,
        cursorDoc: tripsCursorRef.current,
      });
      setUserTrips((prev) => {
        const seen = new Set(prev.map((item) => String(item.id)));
        const appended = page.items.filter((item) => !seen.has(String(item.id)));
        return [...prev, ...appended];
      });
      tripsCursorRef.current = page.nextCursor;
      setHasMoreTrips(page.hasMore);
    } catch (err) {
      console.error("Failed to load more trips:", err);
    } finally {
      setLoadingMoreTrips(false);
    }
  }, [user?.email, hasMoreTrips, loadingMoreTrips]);

  const loadMoreHistory = useCallback(async () => {
    const email = user?.email;
    if (
      !email ||
      !hasMoreHistory ||
      loadingMoreHistory ||
      !historyCursorRef.current
    ) {
      return;
    }
    setLoadingMoreHistory(true);
    try {
      const page = await getUserSearchHistoryPage({
        userEmail: email,
        pageSize: HISTORY_PAGE_SIZE,
        cursorDoc: historyCursorRef.current,
      });
      setSearchHistory((prev) => {
        const seen = new Set(prev.map((item) => String(item.id)));
        const appended = page.items.filter((item) => !seen.has(String(item.id)));
        return [...prev, ...appended];
      });
      historyCursorRef.current = page.nextCursor;
      setHasMoreHistory(page.hasMore);
    } catch (err) {
      console.error("Failed to load more search history:", err);
    } finally {
      setLoadingMoreHistory(false);
    }
  }, [user?.email, hasMoreHistory, loadingMoreHistory]);

  useEffect(() => {
    if (user?.email) {
      refreshUserData(user.email);
    } else {
      setSearchHistory([]);
      setUserTrips([]);
    }
  }, [user?.email, refreshUserData]);

  // Sync auth across tabs
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === "user") {
        setUser(readStoredUser());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const completeSessionSignIn = useCallback((userData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
    setOpenAuthDialog(false);

    const cb = afterLoginCallbackRef.current;
    afterLoginCallbackRef.current = null;
    if (typeof cb === "function") {
      cb(userData);
    }
  }, []);

  const fetchGoogleUserProfile = async (tokenInfo) => {
    setAuthBusy(true);
    try {
      const resp = await axios.get(
        `https://www.googleapis.com/oauth2/v1/userinfo?access_token=${tokenInfo?.access_token}`,
        {
          headers: {
            Authorization: `Bearer ${tokenInfo?.access_token}`,
            Accept: "Application/json",
          },
        }
      );
      completeSessionSignIn({ ...resp.data, authProvider: "google" });
    } catch (err) {
      console.error("Failed to fetch Google user profile:", err);
      toast.error("Could not complete Google sign-in.");
    } finally {
      setAuthBusy(false);
    }
  };

  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: (codeResp) => fetchGoogleUserProfile(codeResp),
    onError: (error) => {
      console.error("Google sign-in error:", error);
      toast.error("Google sign-in failed.");
    },
  });

  const loginWithEmail = useCallback(
    async ({ email, password }) => {
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!cleanEmail || !password) {
        return { ok: false, error: "Please enter both email and password." };
      }
      if (!auth) {
        const msg =
          "Firebase is not configured for email sign-in. Please continue with Google.";
        toast.error(msg);
        return { ok: false, error: msg };
      }

      setAuthBusy(true);
      try {
        const cred = await signInWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );
        const fbUser = cred.user;
        const displayName =
          fbUser.displayName?.trim() || cleanEmail.split("@")[0];
        const parts = displayName.split(/\s+/);
        const userData = {
          email: fbUser.email || cleanEmail,
          name: displayName,
          given_name: parts[0] || displayName,
          family_name: parts.slice(1).join(" "),
          picture: fbUser.photoURL || null,
          uid: fbUser.uid,
          authProvider: "email",
        };
        completeSessionSignIn(userData);
        toast.success(`Welcome back, ${userData.given_name}!`);
        return { ok: true, user: userData };
      } catch (err) {
        console.error("Email login error:", err);
        const msg = mapFirebaseAuthError(err);
        toast.error(msg);
        return { ok: false, error: msg };
      } finally {
        setAuthBusy(false);
      }
    },
    [completeSessionSignIn]
  );

  const registerWithEmail = useCallback(
    async ({ firstName, lastName, email, password }) => {
      const first = String(firstName || "").trim();
      const last = String(lastName || "").trim();
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!first || !cleanEmail || !password) {
        return {
          ok: false,
          error: "Please fill in your name, email, and password.",
        };
      }
      if (password.length < 6) {
        return {
          ok: false,
          error: "Password must be at least 6 characters long.",
        };
      }
      if (!auth) {
        const msg =
          "Firebase is not configured for email sign-up. Please continue with Google.";
        toast.error(msg);
        return { ok: false, error: msg };
      }

      setAuthBusy(true);
      try {
        const cred = await createUserWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );
        const fullName = `${first} ${last}`.trim();
        await updateProfile(cred.user, { displayName: fullName }).catch(
          () => null
        );
        const userData = {
          email: cred.user.email || cleanEmail,
          name: fullName,
          given_name: first,
          family_name: last,
          picture: null,
          uid: cred.user.uid,
          authProvider: "email",
        };
        completeSessionSignIn(userData);
        toast.success("Account created cleanly!");
        return { ok: true, user: userData };
      } catch (err) {
        console.error("Email registration error:", err);
        const msg = mapFirebaseAuthError(err);
        toast.error(msg);
        return { ok: false, error: msg };
      } finally {
        setAuthBusy(false);
      }
    },
    [completeSessionSignIn]
  );

  const requestLogin = useCallback((onAfterLogin = null) => {
    afterLoginCallbackRef.current =
      typeof onAfterLogin === "function" ? onAfterLogin : null;
    setOpenAuthDialog(true);
  }, []);

  const logout = useCallback(() => {
    googleLogout();
    if (auth) {
      signOut(auth).catch(() => null);
    }
    localStorage.removeItem("user");
    setUser(null);
    setSearchHistory([]);
    setUserTrips([]);
    setHasMoreTrips(false);
    setHasMoreHistory(false);
    tripsCursorRef.current = null;
    historyCursorRef.current = null;
    setMobileSidebarOpen(false);
  }, []);

  const recordSearch = useCallback(
    async (payload) => {
      if (!user?.email) return null;
      const entry = await saveSearchHistory({
        ...payload,
        userEmail: user.email,
      });
      if (entry) {
        setSearchHistory((prev) => [
          entry,
          ...prev.filter(
            (item) =>
              item.id !== entry.id &&
              (item.tripId ||
                entry.tripId ||
                item.label?.toLowerCase() !== entry.label?.toLowerCase())
          ),
        ]);
      }
      return entry;
    },
    [user?.email]
  );

  const removeSearchItem = useCallback(
    async (id) => {
      if (!user?.email) return;
      setSearchHistory((prev) => prev.filter((item) => item.id !== id));
      await deleteSearchHistoryItem(user.email, id);
    },
    [user?.email]
  );

  const clearSearches = useCallback(async () => {
    if (!user?.email) return;
    setSearchHistory([]);
    await clearUserSearchHistory(user.email);
    toast("Search history cleared.");
  }, [user?.email]);

  const removeTrip = useCallback(
    async (tripId) => {
      if (!tripId) return;
      setUserTrips((prev) => prev.filter((t) => String(t.id) !== String(tripId)));
      try {
        await deleteUserTrip(tripId);
        toast("Trip removed.");
      } catch (err) {
        console.error("Failed to delete trip:", err);
        toast.error("Could not delete trip.");
        refreshUserData(user?.email);
      }
    },
    [user?.email, refreshUserData]
  );

  const toggleSidebarCollapsed = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("planexa_sidebar_collapsed", String(next));
      return next;
    });
  }, []);

  const contextValue = useMemo(
    () => ({
      user,
      authBusy,
      openAuthDialog,
      setOpenAuthDialog,
      triggerGoogleLogin,
      loginWithEmail,
      registerWithEmail,
      requestLogin,
      logout,
      searchHistory,
      userTrips,
      hasMoreTrips,
      loadingMoreTrips,
      loadMoreTrips,
      hasMoreHistory,
      loadingMoreHistory,
      loadMoreHistory,
      dataLoading,
      refreshUserData,
      recordSearch,
      removeSearchItem,
      clearSearches,
      removeTrip,
      mobileSidebarOpen,
      setMobileSidebarOpen,
      sidebarCollapsed,
      setSidebarCollapsed,
      toggleSidebarCollapsed,
      theme,
      setTheme,
      toggleTheme,
    }),
    [
      user,
      authBusy,
      openAuthDialog,
      triggerGoogleLogin,
      loginWithEmail,
      registerWithEmail,
      requestLogin,
      logout,
      searchHistory,
      userTrips,
      hasMoreTrips,
      loadingMoreTrips,
      loadMoreTrips,
      hasMoreHistory,
      loadingMoreHistory,
      loadMoreHistory,
      dataLoading,
      refreshUserData,
      recordSearch,
      removeSearchItem,
      clearSearches,
      removeTrip,
      mobileSidebarOpen,
      sidebarCollapsed,
      toggleSidebarCollapsed,
      theme,
      setTheme,
      toggleTheme,
    ]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}
