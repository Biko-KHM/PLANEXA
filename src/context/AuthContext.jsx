import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { googleLogout, useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { toast } from "sonner";
import { AuthContext } from "@/context/auth-context";
import {
  clearUserSearchHistory,
  deleteSearchHistoryItem,
  deleteUserTrip,
  getUserSearchHistory,
  getUserTripsByEmail,
  saveSearchHistory,
} from "@/service/historyService";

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

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [openAuthDialog, setOpenAuthDialog] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [userTrips, setUserTrips] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem("planexa_sidebar_collapsed") === "true"
  );
  const [theme, setThemeState] = useState(readStoredTheme);

  const afterLoginCallbackRef = useRef(null);

  useEffect(() => {
    const favicon =
      document.querySelector("link[rel='icon']") ||
      document.createElement("link");
    favicon.rel = "icon";
    favicon.href = "/planexalogo.jpeg";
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
      return;
    }

    setDataLoading(true);
    try {
      const [history, trips] = await Promise.all([
        getUserSearchHistory(email),
        getUserTripsByEmail(email),
      ]);
      setSearchHistory(history);
      setUserTrips(trips);
    } catch (err) {
      console.error("Failed to refresh user data:", err);
    } finally {
      setDataLoading(false);
    }
  }, []);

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

  const fetchGoogleUserProfile = async (tokenInfo) => {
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
      localStorage.setItem("user", JSON.stringify(resp.data));
      setUser(resp.data);
      setOpenAuthDialog(false);

      const cb = afterLoginCallbackRef.current;
      afterLoginCallbackRef.current = null;
      if (typeof cb === "function") {
        cb(resp.data);
      }
    } catch (err) {
      console.error("Failed to fetch Google user profile:", err);
      toast.error("Could not complete Google sign-in.");
    }
  };

  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: (codeResp) => fetchGoogleUserProfile(codeResp),
    onError: (error) => {
      console.error("Google sign-in error:", error);
      toast.error("Google sign-in failed.");
    },
  });

  const requestLogin = useCallback((onAfterLogin = null) => {
    afterLoginCallbackRef.current =
      typeof onAfterLogin === "function" ? onAfterLogin : null;
    setOpenAuthDialog(true);
  }, []);

  const logout = useCallback(() => {
    googleLogout();
    localStorage.removeItem("user");
    setUser(null);
    setSearchHistory([]);
    setUserTrips([]);
    setMobileSidebarOpen(false);
  }, []);

  const recordSearch = useCallback(
    async (payload) => {
      if (!user?.email) return null;
      const entry = await saveSearchHistory({
        ...payload,
        userEmail: user.email,
      });
      await refreshUserData(user.email);
      return entry;
    },
    [user?.email, refreshUserData]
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
      openAuthDialog,
      setOpenAuthDialog,
      triggerGoogleLogin,
      requestLogin,
      logout,
      searchHistory,
      userTrips,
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
      openAuthDialog,
      triggerGoogleLogin,
      requestLogin,
      logout,
      searchHistory,
      userTrips,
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
