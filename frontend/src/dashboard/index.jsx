import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  CURATED_SHOWCASE,
  HERO_SCENES,
  POPULAR_DESTINATIONS,
} from "@/components/landing/LandingData";
import {
  geocodePlace,
  getPlacePhotoUrl,
  hasMapboxToken,
  searchPlaces,
} from "@/service/GlobalApi";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookmarkCheck,
  Briefcase,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Heart,
  History,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  Star,
  Trash2,
  Wallet,
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";

const CALENDAR_DAYS = ["Mon", "Tue", "Wed", "Thr", "Fri", "Sat", "Sun"];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function buildCalendarCells(year, month) {
  const firstDay = new Date(year, month, 1);
  // Monday = 0 ... Sunday = 6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const cells = [];
  for (let i = startOffset - 1; i >= 0; i -= 1) {
    cells.push({
      day: prevMonthDays - i,
      inMonth: false,
      key: `prev-${prevMonthDays - i}`,
    });
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({ day: d, inMonth: true, key: `cur-${d}` });
  }
  const trailing = (7 - (cells.length % 7)) % 7;
  for (let i = 1; i <= trailing; i += 1) {
    cells.push({ day: i, inMonth: false, key: `next-${i}` });
  }
  return cells;
}

function DestinationPhoto({
  label,
  coords,
  fallback,
  preferFallback = false,
  avoidMapFallback = false,
  loading = "lazy",
  alt,
  className,
}) {
  const [src, setSrc] = useState(fallback || "/placeholder.jpg");

  useEffect(() => {
    setSrc(fallback || "/placeholder.jpg");
    if (preferFallback || !label) return;
    let active = true;
    getPlacePhotoUrl(label, coords).then((url) => {
      const isMapFallback =
        typeof url === "string" &&
        (url.includes("api.mapbox.com/styles") ||
          url.includes("/api/places/static-map"));
      if (
        active &&
        url &&
        url !== "/placeholder.jpg" &&
        !(avoidMapFallback && isMapFallback)
      ) {
        setSrc(url);
      }
    });
    return () => {
      active = false;
    };
  }, [label, coords, fallback, preferFallback, avoidMapFallback]);

  return (
    <img
      src={src}
      onError={(e) => {
        e.currentTarget.src = fallback || "/placeholder.jpg";
      }}
      alt={alt || label}
      loading={loading}
      decoding="async"
      className={className}
    />
  );
}

function Dashboard() {
  const {
    user,
    userTrips,
    hasMoreTrips,
    loadingMoreTrips,
    loadMoreTrips,
    searchHistory,
    hasMoreHistory,
    loadingMoreHistory,
    loadMoreHistory,
    recordSearch,
    removeSearchItem,
    clearSearches,
    removeTrip,
  } = useAuth();

  const navigate = useNavigate();
  const searchWrapRef = useRef(null);
  const skipAutocompleteRef = useRef(false);

  const [topQuery, setTopQuery] = useState("");
  const [selectedLoc, setSelectedLoc] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const [tripDays, setTripDays] = useState(4);
  const [tripBudget, setTripBudget] = useState("Moderate");

  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [spotlightPaused, setSpotlightPaused] = useState(false);
  const [cardsTab, setCardsTab] = useState("popular");
  const [cardsPage, setCardsPage] = useState(0);
  const [railTab, setRailTab] = useState("destinations");
  const [railDestLimit, setRailDestLimit] = useState(5);
  const [railHistoryLimit, setRailHistoryLimit] = useState(5);

  const favStorageKey = user?.email
    ? `planexa_favorites_${user.email.toLowerCase()}`
    : null;

  const [favoriteIds, setFavoriteIds] = useState(() => {
    if (!favStorageKey) return [];
    try {
      const raw = localStorage.getItem(favStorageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!favStorageKey) {
      setFavoriteIds([]);
      return;
    }
    try {
      const raw = localStorage.getItem(favStorageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      setFavoriteIds(Array.isArray(parsed) ? parsed : []);
    } catch {
      setFavoriteIds([]);
    }
  }, [favStorageKey]);

  const isFavorite = (item) => {
    const key = String(item?.id || item?.label || "");
    return Boolean(key) && favoriteIds.includes(key);
  };

  const toggleFavorite = (item, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const key = String(item?.id || item?.label || "");
    if (!key) return;
    setFavoriteIds((prev) => {
      const next = prev.includes(key)
        ? prev.filter((id) => id !== key)
        : [...prev, key];
      if (favStorageKey) {
        try {
          localStorage.setItem(favStorageKey, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
      }
      return next;
    });
  };

  const today = useMemo(() => new Date(), []);
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [selectedStartDay, setSelectedStartDay] = useState(today.getDate());

  useEffect(() => {
    const handleOutside = (e) => {
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(e.target)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    if (skipAutocompleteRef.current) {
      skipAutocompleteRef.current = false;
      return;
    }

    const trimmed = topQuery.trim();
    if (trimmed.length < 2 || !hasMapboxToken()) {
      setSuggestions([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await searchPlaces(trimmed, controller.signal);
        setSuggestions(res);
        setShowDropdown(true);
      } catch (err) {
        if (err?.name !== "CanceledError" && err?.code !== "ERR_CANCELED") {
          console.error(err);
        }
      }
    }, 260);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [topQuery]);

  const curatedCatalog = useMemo(
    () => [
      ...POPULAR_DESTINATIONS.map((d) => ({
        id: d.label,
        title: d.name,
        region: d.country,
        label: d.label,
        description:
          d.subtitle ||
          "Curated boutique stays and scenic mapped day routes tailored around your pace.",
        days: d.days,
        budget: d.budget,
        traveler: "Curated Route",
        rating: d.rating,
        coords: d.coords,
        fallback: d.fallbackImage,
        preferFallback: d.preferFallback,
        avoidMapFallback: true,
        isSavedTrip: false,
      })),
      ...CURATED_SHOWCASE.map((c) => ({
        id: c.label,
        title: c.title,
        region: c.country,
        label: c.label,
        photoQuery: c.photoQuery,
        description: `${c.subtitle}. Complete with vetted hotels and a structured multi-day itinerary.`,
        days: c.days,
        budget: c.budget,
        traveler: "Explore Pick",
        rating: c.rating,
        coords: c.coords,
        fallback: c.fallbackImage,
        avoidMapFallback: true,
        isSavedTrip: false,
      })),
    ],
    []
  );

  const savedTripItems = useMemo(
    () =>
      userTrips.map((trip, i) => ({
        id: trip.id,
        tripId: trip.id,
        title: trip?.userSelection?.location?.label || "Saved Itinerary",
        region: "Saved Plan",
        label: trip?.userSelection?.location?.label || "Saved Itinerary",
        description: `${
          trip?.userSelection?.noOfDays || 3
        }-day intelligent itinerary crafted for ${
          trip?.userSelection?.traveler || "your trip"
        } on a ${trip?.userSelection?.budget || "Moderate"} budget.`,
        days: Number(trip?.userSelection?.noOfDays || 3),
        budget: trip?.userSelection?.budget || "Moderate",
        traveler: trip?.userSelection?.traveler || "Traveler",
        rating: "4.9",
        coords: trip?.userSelection?.location?.value || null,
        fallback: HERO_SCENES[i % HERO_SCENES.length].image,
        isSavedTrip: true,
      })),
    [userTrips]
  );

  const spotlightItems = useMemo(
    () =>
      savedTripItems.length > 0
        ? [...savedTripItems, ...curatedCatalog]
        : curatedCatalog,
    [savedTripItems, curatedCatalog]
  );

  const activeSpotlight =
    spotlightItems[spotlightIndex % spotlightItems.length] || curatedCatalog[0];

  useEffect(() => {
    if (spotlightPaused || spotlightItems.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setSpotlightIndex((prev) => (prev + 1) % spotlightItems.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [spotlightPaused, spotlightItems.length]);

  const spotlightPreviewItems = useMemo(
    () =>
      [0, 1, 2].map((offset) => {
        const idx = (spotlightIndex + offset) % spotlightItems.length;
        return { item: spotlightItems[idx], idx };
      }),
    [spotlightIndex, spotlightItems]
  );

  const stats = useMemo(() => {
    const totalDays = userTrips.reduce(
      (sum, t) => sum + Number(t?.userSelection?.noOfDays || 0),
      0
    );
    return {
      tripsCount: userTrips.length,
      totalDays,
      searchesCount: searchHistory.length,
    };
  }, [userTrips, searchHistory]);

  const calendarCells = useMemo(
    () => buildCalendarCells(calYear, calMonth),
    [calYear, calMonth]
  );

  const rangeEndDay = Math.min(
    selectedStartDay + Math.max(tripDays - 1, 0),
    new Date(calYear, calMonth + 1, 0).getDate()
  );

  const handleStepMonth = (delta) => {
    const nextDate = new Date(calYear, calMonth + delta, 1);
    setCalYear(nextDate.getFullYear());
    setCalMonth(nextDate.getMonth());
  };

  const handleTopSearchSubmit = async (e) => {
    e.preventDefault();
    const trimmed = topQuery.trim();
    if (!trimmed) {
      navigate("/create-trip", {
        state: { prefillDays: tripDays, prefillBudget: tripBudget },
      });
      return;
    }

    let loc = selectedLoc;
    if (!loc?.label) {
      const geocoded = await geocodePlace(trimmed);
      loc = geocoded || { label: trimmed, value: null };
    }

    if (user?.email) {
      recordSearch({ label: loc.label, location: loc });
    }

    navigate("/create-trip", {
      state: {
        prefillLocation: loc,
        prefillDays: tripDays,
        prefillBudget: tripBudget,
      },
    });
  };

  const handleOpenDestination = (item) => {
    if (item?.tripId) {
      navigate(`/view-trip/${item.tripId}`);
      return;
    }
    const loc = { label: item.label, value: item.coords || null };
    if (user?.email) {
      recordSearch({ label: item.label, location: loc });
    }
    navigate("/create-trip", {
      state: {
        prefillLocation: loc,
        prefillDays: item.days || tripDays,
        prefillBudget: item.budget || tripBudget,
      },
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100/80 dark:bg-zinc-950 pt-12 px-5 flex items-center justify-center">
        <div className="max-w-md w-full rounded-2xl border bg-card text-card-foreground p-8 text-center shadow-sm space-y-4">
          <img
            src="/planexalogo.jpeg"
            alt="PLANEXA"
            className="h-12 w-12 mx-auto rounded-xl object-cover"
          />
          <h1 className="font-display text-2xl font-bold">
            Sign in to view your Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Access your saved trips, per-account destination search history, and
            travel workspace.
          </p>
          <Link
            to="/login"
            state={{ from: "/dashboard" }}
            className="block w-full p-[1.5px] rounded-full bg-[#1B9EB2] shadow-sm hover:shadow-md transition-all active:scale-[0.99]"
          >
            <span className="w-full py-2.5 px-4 rounded-full bg-white text-[#1B9EB2] hover:bg-zinc-50 dark:bg-zinc-950 dark:text-[#1B9EB2] dark:hover:bg-zinc-900 font-semibold text-sm flex items-center justify-center gap-2 transition-colors">
              <span className="h-5 w-5 rounded-full bg-zinc-100 dark:bg-white flex items-center justify-center shrink-0">
                <FcGoogle className="h-4 w-4" />
              </span>
              <span>Sign In With Email or Google</span>
            </span>
          </Link>
        </div>
      </div>
    );
  }

  const activeBottomList =
    cardsTab === "saved" && savedTripItems.length > 0
      ? savedTripItems
      : curatedCatalog;
  const bottomPageCount = Math.max(1, Math.ceil(activeBottomList.length / 3));
  const safeBottomPage = Math.min(cardsPage, bottomPageCount - 1);
  const displayedBottomCards = activeBottomList.slice(
    safeBottomPage * 3,
    safeBottomPage * 3 + 3
  );

  const displayedRailDestinations = (
    savedTripItems.length > 0 ? savedTripItems : curatedCatalog
  ).slice(0, railDestLimit);
  const hasMoreRailDestinations =
    savedTripItems.length > 0
      ? savedTripItems.length > railDestLimit || hasMoreTrips
      : curatedCatalog.length > railDestLimit;
  const displayedRailHistory = searchHistory.slice(0, railHistoryLimit);
  const hasMoreRailHistory =
    searchHistory.length > railHistoryLimit || hasMoreHistory;

  return (
    <div className="w-full lg:h-screen lg:overflow-hidden">
      <div className="pt-3.5 md:pt-3 pb-3 px-4 sm:px-5 lg:px-6 w-full max-w-[1280px] mx-auto lg:h-full flex flex-col gap-3">
        {/* Top Search + Filter Popover + Alerts/Profile Bar */}
        <div className="shrink-0 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-1 min-w-0 max-w-md">
            <form
              onSubmit={handleTopSearchSubmit}
              ref={searchWrapRef}
              className="relative flex-1 min-w-0"
            >
              <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={topQuery}
                onFocus={() => {
                  if (suggestions.length > 0) setShowDropdown(true);
                }}
                onChange={(e) => {
                  setTopQuery(e.target.value);
                  setSelectedLoc(null);
                }}
                placeholder="Search city, island, or lake..."
                className="w-full h-9 pl-9 pr-3 rounded-full bg-card border border-slate-200/85 dark:border-zinc-800 shadow-sm text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#267A88]"
              />

              {showDropdown && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-50 mt-2 rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl max-h-60 overflow-y-auto">
                  {suggestions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        skipAutocompleteRef.current = true;
                        setTopQuery(item.label);
                        setSelectedLoc({
                          label: item.label,
                          value: item.value,
                        });
                        setSuggestions([]);
                        setShowDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs hover:bg-accent flex items-start gap-2 border-b last:border-b-0"
                    >
                      <MapPin className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{item.name}</div>
                        {item.label !== item.name && (
                          <div className="text-muted-foreground truncate">
                            {item.label}
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </form>

            {/* Quick Preferences Popover Button */}
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  title="Trip duration & budget filter"
                  className="h-9 w-9 rounded-full bg-[#267A88] hover:bg-[#1B9EB2] text-white shadow-sm flex items-center justify-center shrink-0 transition-colors"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-64 p-4 space-y-3">
                <p className="font-display text-xs font-bold text-foreground">
                  Quick Trip Defaults
                </p>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-muted-foreground">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={tripDays}
                    onChange={(e) => setTripDays(Number(e.target.value) || 1)}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background font-mono text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-muted-foreground">
                    Budget Tier
                  </label>
                  <select
                    value={tripBudget}
                    onChange={(e) => setTripBudget(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background text-sm"
                  >
                    <option value="Cheap">Cheap</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Luxury">Luxury</option>
                  </select>
                </div>
                <Button
                  type="button"
                  onClick={handleTopSearchSubmit}
                  className="w-full rounded-full bg-[#1B9EB2] hover:bg-[#158394] text-white h-9 text-xs font-semibold"
                >
                  Build Trip With Filters
                </Button>
              </PopoverContent>
            </Popover>
          </div>

          {/* Right Workspace Context + Bell + Profile (Desktop/Tablet) */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <div className="hidden xl:flex items-center gap-1.5 text-[11px] text-muted-foreground pr-2 border-r border-border">
              <MapPin className="h-3.5 w-3.5 text-[#1B9EB2]" />
              <span className="max-w-[140px] truncate font-medium text-foreground">
                {activeSpotlight?.region || "Global Planner"}
              </span>
            </div>

            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  title="Recent search alerts"
                  className="relative h-9 w-9 md:h-8 md:w-8 rounded-full bg-card border border-slate-200/85 dark:border-zinc-800 shadow-sm flex items-center justify-center text-foreground hover:text-[#1B9EB2] transition-colors"
                >
                  <Bell className="h-3.5 w-3.5" />
                  {searchHistory.length > 0 && (
                    <span className="absolute top-1.5 right-2 h-1.5 w-1.5 rounded-full bg-amber-400" />
                  )}
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-72 p-3 space-y-2">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="font-display text-xs font-bold">
                    Recent Searches
                  </span>
                  <span className="font-mono text-[10px] text-[#1B9EB2]">
                    {searchHistory.length} saved
                  </span>
                </div>
                {searchHistory.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-2">
                    No searches recorded yet.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {searchHistory.slice(0, 5).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleOpenDestination(item)}
                        className="w-full text-left rounded-lg px-2 py-1.5 hover:bg-muted flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="truncate font-medium">
                          {item.label}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </PopoverContent>
            </Popover>

            <Link
              to="/create-trip"
              className="inline-flex items-center gap-1 rounded-full bg-[#1B9EB2] hover:bg-[#158394] text-white px-3.5 h-8 text-[11px] font-semibold shadow-sm transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Trip</span>
            </Link>

            <img
              src={user?.picture || "/planexalogo.jpeg"}
              onError={(e) => {
                e.currentTarget.src = "/planexalogo.jpeg";
              }}
              alt={user?.name || "User"}
              className="h-8 w-8 rounded-full border border-white dark:border-zinc-800 shadow-sm object-cover bg-white shrink-0"
            />
          </div>
        </div>

        {/* Main 2-Column Editorial Workspace Grid */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left 8 Columns: Destination Spotlight + Cards Grid + Quick Workspace Metrics */}
          <div
            className="lg:col-span-8 flex flex-col justify-between gap-3 min-h-0"
            onMouseEnter={() => setSpotlightPaused(true)}
            onMouseLeave={() => setSpotlightPaused(false)}
          >
            {/* Spotlight Breadcrumb + Showcase Group */}
            <div className="space-y-2.5 shrink-0">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      setSpotlightIndex(
                        (prev) =>
                          (prev - 1 + spotlightItems.length) %
                          spotlightItems.length
                      )
                    }
                    aria-label="Previous spotlight"
                    className="h-8 w-8 rounded-xl bg-card border border-slate-200/80 dark:border-zinc-800 shadow-sm flex items-center justify-center text-foreground hover:text-[#1B9EB2] transition-colors shrink-0"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <p className="text-xs sm:text-sm text-muted-foreground truncate">
                    {activeSpotlight.region} /{" "}
                    <span className="font-semibold text-foreground">
                      {activeSpotlight.title}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setSpotlightIndex(
                        (prev) =>
                          (prev - 1 + spotlightItems.length) %
                          spotlightItems.length
                      )
                    }
                    aria-label="Previous featured place"
                    className="p-1 text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSpotlightIndex(
                        (prev) => (prev + 1) % spotlightItems.length
                      )
                    }
                    aria-label="Next featured place"
                    className="p-1 text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Featured Trip Spotlight Showcase Card */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                {/* Left Square Image Frame with Floating Dynamic Scene Thumbnails */}
                <div className="sm:col-span-5 relative h-44 lg:h-[178px] xl:h-[196px] rounded-[20px] overflow-hidden shadow-md bg-zinc-900">
                <AnimatePresence mode="wait">
                  <Motion.div
                    key={activeSpotlight.id}
                    initial={{ opacity: 0.4, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.4 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full w-full"
                  >
                    <DestinationPhoto
                      label={
                        activeSpotlight.photoQuery || activeSpotlight.label
                      }
                      coords={activeSpotlight.coords}
                      fallback={activeSpotlight.fallback}
                      preferFallback={activeSpotlight.preferFallback}
                      avoidMapFallback={activeSpotlight.avoidMapFallback}
                      alt={activeSpotlight.title}
                      loading="eager"
                      className="h-full w-full object-cover"
                    />
                  </Motion.div>
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10 pointer-events-none" />

                {activeSpotlight.isSavedTrip ? (
                  <span className="absolute top-2.5 right-2.5 h-7 w-7 rounded-full bg-white/95 shadow-md flex items-center justify-center">
                    <BookmarkCheck className="h-3.5 w-3.5 text-[#1B9EB2]" />
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => toggleFavorite(activeSpotlight, e)}
                    aria-label={
                      isFavorite(activeSpotlight)
                        ? `Remove ${activeSpotlight.title} from favorites`
                        : `Save ${activeSpotlight.title} to favorites`
                    }
                    title={
                      isFavorite(activeSpotlight)
                        ? "Remove favorite"
                        : "Save favorite"
                    }
                    className="absolute top-2.5 right-2.5 h-7 w-7 rounded-full bg-white/95 shadow-md flex items-center justify-center hover:scale-105 transition-transform"
                  >
                    <Heart
                      className={`h-3.5 w-3.5 transition-colors ${
                        isFavorite(activeSpotlight)
                          ? "text-rose-500 fill-rose-500"
                          : "text-slate-600 hover:text-rose-500"
                      }`}
                    />
                  </button>
                )}

                {/* Bottom Frosted Mini Scenic Strip linked dynamically to spotlight slides */}
                <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-xl bg-white/25 dark:bg-black/45 backdrop-blur-md border border-white/35 p-1 grid grid-cols-4 gap-1">
                  {spotlightPreviewItems.map(({ item, idx }, offsetIdx) => (
                    <button
                      key={`${item.id}-${offsetIdx}`}
                      type="button"
                      onClick={() => setSpotlightIndex(idx)}
                      title={item.title}
                      className={`h-8 rounded-lg overflow-hidden border transition-all ${
                        offsetIdx === 0
                          ? "border-white ring-2 ring-[#1B9EB2]"
                          : "border-white/50 opacity-85 hover:opacity-100 hover:scale-105"
                      }`}
                    >
                      <DestinationPhoto
                        label={item.photoQuery || item.label}
                        coords={item.coords}
                        fallback={item.fallback}
                        preferFallback={item.preferFallback}
                        avoidMapFallback={item.avoidMapFallback}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                  <Link
                    to="/explore"
                    className="h-8 rounded-lg bg-[#0F3C46]/90 hover:bg-[#1B9EB2] text-white font-mono text-[10px] font-bold flex items-center justify-center transition-colors"
                    title="Browse all destinations"
                  >
                    +{spotlightItems.length}
                  </Link>
                </div>
              </div>

              {/* Right Details Column */}
              <Motion.div
                key={`meta-${activeSpotlight.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="sm:col-span-7 flex flex-col justify-between space-y-2"
              >
                <div>
                  <h1 className="font-display text-lg sm:text-2xl font-bold tracking-tight text-foreground leading-tight truncate">
                    {activeSpotlight.title}
                  </h1>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                    <MapPin className="h-3 w-3 text-[#1B9EB2] shrink-0" />
                    <span className="truncate">
                      {activeSpotlight.region || activeSpotlight.label}
                    </span>
                  </p>
                  <p className="hidden sm:block mt-1.5 text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {activeSpotlight.description}
                  </p>
                </div>

                {/* Duration & Budget Chips */}
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-card border border-slate-200/80 dark:border-zinc-800 px-2.5 py-1 shadow-sm font-medium text-foreground">
                    <Clock className="h-3 w-3 text-[#1B9EB2] shrink-0" />
                    <span>{activeSpotlight.days} Days</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-card border border-slate-200/80 dark:border-zinc-800 px-2.5 py-1 shadow-sm font-medium text-foreground">
                    <Wallet className="h-3 w-3 text-[#1B9EB2] shrink-0" />
                    <span>{activeSpotlight.budget} Tier</span>
                  </span>
                  {activeSpotlight.isSavedTrip && activeSpotlight.traveler && (
                    <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-card border border-slate-200/80 dark:border-zinc-800 px-2.5 py-1 shadow-sm text-muted-foreground">
                      <Compass className="h-3 w-3 text-[#1B9EB2] shrink-0" />
                      <span>{activeSpotlight.traveler}</span>
                    </span>
                  )}
                </div>

                {/* Bottom Action Strip */}
                <div className="flex items-center justify-between gap-2.5 pt-0.5">
                  <div className="hidden sm:block">
                    <p className="text-[10px] text-muted-foreground">
                      {activeSpotlight.isSavedTrip
                        ? "Saved Itinerary"
                        : "Suggested Pace"}
                    </p>
                    <p className="font-display text-sm font-bold text-foreground">
                      {activeSpotlight.days} Days · {activeSpotlight.budget}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenDestination(activeSpotlight)}
                    className="w-full sm:w-auto rounded-full bg-[#267A88] hover:bg-[#1B9EB2] text-white px-4 h-9 text-xs font-semibold shadow-sm inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>
                      {activeSpotlight.isSavedTrip
                        ? "Open Itinerary"
                        : "Plan Travel"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </Motion.div>
              </div>
            </div>

            {/* Bottom Cards Section: Popular Places & Your Saved Trips */}
            <div className="flex-1 min-h-0 flex flex-col justify-center gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setCardsTab("popular");
                      setCardsPage(0);
                    }}
                    className={`font-display text-[13px] sm:text-base font-bold whitespace-nowrap transition-colors ${
                      cardsTab === "popular"
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Popular places
                  </button>
                  <span className="text-border">/</span>
                  <button
                    type="button"
                    onClick={() => {
                      setCardsTab("saved");
                      setCardsPage(0);
                    }}
                    className={`font-display text-[13px] sm:text-base font-bold whitespace-nowrap transition-colors ${
                      cardsTab === "saved"
                        ? "text-[#1B9EB2]"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    My Trips ({stats.tripsCount}{hasMoreTrips ? "+" : ""})
                  </button>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {(bottomPageCount > 1 ||
                    (cardsTab === "saved" && hasMoreTrips)) && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={safeBottomPage <= 0}
                        onClick={() =>
                          setCardsPage((prev) => Math.max(0, prev - 1))
                        }
                        aria-label="Previous cards page"
                        className="h-6 w-6 rounded-full border border-border bg-card flex items-center justify-center text-foreground hover:border-[#1B9EB2] disabled:opacity-35 disabled:pointer-events-none transition-colors"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={
                          safeBottomPage >= bottomPageCount - 1 &&
                          !(cardsTab === "saved" && hasMoreTrips)
                        }
                        onClick={async () => {
                          if (safeBottomPage < bottomPageCount - 1) {
                            setCardsPage(safeBottomPage + 1);
                          } else if (cardsTab === "saved" && hasMoreTrips) {
                            await loadMoreTrips();
                            setCardsPage(safeBottomPage + 1);
                          }
                        }}
                        aria-label="Next cards page"
                        className="h-6 w-6 rounded-full border border-border bg-card flex items-center justify-center text-foreground hover:border-[#1B9EB2] disabled:opacity-35 disabled:pointer-events-none transition-colors"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  <Link
                    to={cardsTab === "saved" ? "/my-trips" : "/explore"}
                    className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                  >
                    <span>Show all</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {displayedBottomCards.map((item) => (
                  <div key={item.id} className="group space-y-1.5">
                    <div className="relative h-28 lg:h-[112px] xl:h-[126px] rounded-2xl overflow-hidden shadow-sm border border-slate-200/80 dark:border-zinc-800 bg-zinc-900">
                      <button
                        type="button"
                        onClick={() => handleOpenDestination(item)}
                        className="h-full w-full block text-left"
                      >
                        <DestinationPhoto
                          label={item.photoQuery || item.label}
                          coords={item.coords}
                          fallback={item.fallback}
                          preferFallback={item.preferFallback}
                          avoidMapFallback={item.avoidMapFallback}
                          alt={item.title}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                      </button>

                      {item.isSavedTrip ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeTrip(item.tripId);
                          }}
                          title="Delete trip"
                          className="absolute top-2.5 right-2.5 h-7 w-7 rounded-full bg-white/95 text-slate-700 hover:text-destructive shadow-md flex items-center justify-center transition-colors"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => toggleFavorite(item, e)}
                          aria-label={
                            isFavorite(item)
                              ? `Remove ${item.title} from favorites`
                              : `Save ${item.title} to favorites`
                          }
                          title={
                            isFavorite(item)
                              ? "Remove favorite"
                              : "Save favorite"
                          }
                          className="absolute top-2.5 right-2.5 h-7 w-7 rounded-full bg-white/95 shadow-md flex items-center justify-center hover:scale-105 transition-transform"
                        >
                          <Heart
                            className={`h-3 w-3 transition-colors ${
                              isFavorite(item)
                                ? "text-rose-500 fill-rose-500"
                                : "text-slate-600 hover:text-rose-500"
                            }`}
                          />
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenDestination(item)}
                      className="w-full text-left px-0.5"
                    >
                      <h3 className="font-display text-xs font-bold text-foreground truncate group-hover:text-[#1B9EB2] transition-colors">
                        {item.title}
                      </h3>
                      <div className="mt-0.5 flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="h-2.5 w-2.5 text-[#1B9EB2] shrink-0" />
                          <span className="truncate">
                            {item.region} · {item.days}d
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-0.5 font-mono font-semibold text-foreground shrink-0">
                          <Star className="h-2.5 w-2.5 text-amber-400 fill-amber-400" />
                          {item.rating}
                        </span>
                      </div>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Compact Summary KPI Strip */}
            <div className="shrink-0 rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-card px-3 py-1.5 shadow-sm grid grid-cols-3 divide-x divide-border/70">
              <Link
                to="/my-trips"
                className="px-2 flex items-center gap-2 group"
              >
                <span className="h-7 w-7 rounded-lg bg-[#267A88]/10 text-[#267A88] dark:text-[#1B9EB2] flex items-center justify-center shrink-0">
                  <Briefcase className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex items-baseline gap-1.5">
                  <p className="font-mono text-sm font-bold leading-none">
                    {stats.tripsCount}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    Saved Plans
                  </p>
                </div>
              </Link>

              <button
                type="button"
                onClick={() => setRailTab("searches")}
                className="px-2 flex items-center gap-2 text-left"
              >
                <span className="h-7 w-7 rounded-lg bg-[#1B9EB2]/10 text-[#1B9EB2] flex items-center justify-center shrink-0">
                  <History className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex items-baseline gap-1.5">
                  <p className="font-mono text-sm font-bold leading-none">
                    {stats.searchesCount}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    Searches
                  </p>
                </div>
              </button>

              <div className="px-2 flex items-center gap-2">
                <span className="h-7 w-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CalendarDays className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex items-baseline gap-1.5">
                  <p className="font-mono text-sm font-bold leading-none">
                    {stats.totalDays}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    Days Mapped
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right 4 Columns: Interactive Trip Calendar + My Destinations / History List */}
          <div className="lg:col-span-4 flex flex-col gap-3 min-h-0">
            {/* Interactive Trip Date Planner Calendar */}
            <div className="shrink-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-3 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleStepMonth(-1)}
                  aria-label="Previous month"
                  className="h-6 w-6 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                >
                  <ChevronLeft className="h-3 w-3" />
                </button>
                <p className="font-display text-xs font-bold text-foreground">
                  {MONTH_NAMES[calMonth]} {calYear}
                </p>
                <button
                  type="button"
                  onClick={() => handleStepMonth(1)}
                  aria-label="Next month"
                  className="h-6 w-6 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                >
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>

              <div className="grid grid-cols-7 text-center text-[10px] font-medium text-muted-foreground">
                {CALENDAR_DAYS.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-y-0.5 text-center font-mono text-[10px]">
                {calendarCells.map((cell) => {
                  const isStart = cell.inMonth && cell.day === selectedStartDay;
                  const isEnd =
                    cell.inMonth &&
                    cell.day === rangeEndDay &&
                    rangeEndDay !== selectedStartDay;
                  const inSpan =
                    cell.inMonth &&
                    cell.day > selectedStartDay &&
                    cell.day < rangeEndDay;

                  return (
                    <button
                      key={cell.key}
                      type="button"
                      disabled={!cell.inMonth}
                      onClick={() => cell.inMonth && setSelectedStartDay(cell.day)}
                      className={`h-6 w-full flex items-center justify-center transition-colors ${
                        !cell.inMonth
                          ? "text-muted-foreground/35 cursor-default"
                          : isStart
                          ? "rounded-full bg-[#267A88] text-white font-bold shadow-sm"
                          : isEnd
                          ? "rounded-full bg-[#267A88] text-white font-bold shadow-sm ring-2 ring-[#267A88]/25"
                          : inSpan
                          ? "bg-[#1B9EB2]/15 text-[#267A88] dark:text-[#7CE4F2] font-semibold"
                          : "rounded-full text-foreground hover:bg-muted"
                      }`}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>

              <div className="pt-1 border-t border-border/70 flex items-center justify-between text-[10px]">
                <span className="text-muted-foreground">
                  Selected:{" "}
                  <strong className="text-foreground">
                    {tripDays}-day window
                  </strong>
                </span>
                <Link
                  to="/create-trip"
                  state={{ prefillDays: tripDays, prefillBudget: tripBudget }}
                  className="font-semibold text-[#1B9EB2] hover:underline"
                >
                  Plan these days →
                </Link>
              </div>
            </div>

            {/* My Destinations / Search History Scenic Feed */}
            <div className="flex-1 min-h-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-3 shadow-sm flex flex-col gap-2.5 overflow-hidden">
              <div className="shrink-0 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRailTab("destinations")}
                    className={`font-display text-xs sm:text-sm font-bold transition-colors ${
                      railTab === "destinations"
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    My Destinations
                  </button>
                  <span className="text-border">/</span>
                  <button
                    type="button"
                    onClick={() => setRailTab("searches")}
                    className={`font-display text-xs sm:text-sm font-bold transition-colors ${
                      railTab === "searches"
                        ? "text-[#1B9EB2]"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    History ({searchHistory.length})
                  </button>
                </div>

                {railTab === "searches" && searchHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={clearSearches}
                    className="text-[11px] font-medium text-muted-foreground hover:text-destructive transition-colors"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {railTab === "destinations" ? (
                <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
                  {displayedRailDestinations.map((item, idx) => (
                    <div
                      key={item.id}
                      className="group flex items-center gap-2.5 rounded-xl p-1 hover:bg-muted/60 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => handleOpenDestination(item)}
                        className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                      >
                        <div className="h-11 w-11 rounded-xl overflow-hidden shrink-0 border border-border/60 bg-muted">
                          <DestinationPhoto
                            label={item.photoQuery || item.label}
                            coords={item.coords}
                            fallback={
                              item.fallback ||
                              HERO_SCENES[idx % HERO_SCENES.length].image
                            }
                            preferFallback={item.preferFallback}
                            avoidMapFallback={item.avoidMapFallback}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-xs font-bold text-foreground truncate group-hover:text-[#1B9EB2] transition-colors">
                            {item.title}
                          </p>
                          <p className="font-mono text-[10px] text-[#1B9EB2] mt-0.5">
                            {item.days} Days · {item.budget}
                          </p>
                          <p className="text-[10px] text-muted-foreground truncate">
                            {item.description}
                          </p>
                        </div>
                      </button>

                      {item.isSavedTrip && (
                        <button
                          type="button"
                          onClick={() => removeTrip(item.tripId)}
                          title="Delete trip"
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-muted-foreground hover:text-destructive transition-all shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}

                  {hasMoreRailDestinations && (
                    <button
                      type="button"
                      disabled={loadingMoreTrips}
                      onClick={async () => {
                        if (
                          savedTripItems.length > 0 &&
                          railDestLimit >= savedTripItems.length &&
                          hasMoreTrips
                        ) {
                          await loadMoreTrips();
                        }
                        setRailDestLimit((prev) => prev + 5);
                      }}
                      className="w-full py-1.5 rounded-xl border border-border/70 text-[11px] font-semibold text-[#1B9EB2] hover:bg-muted/60 transition-colors"
                    >
                      {loadingMoreTrips ? "Loading..." : "Show more"}
                    </button>
                  )}
                </div>
              ) : searchHistory.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 leading-relaxed">
                  Places you search or generate itineraries for save
                  automatically here for{" "}
                  <strong className="text-foreground">{user.email}</strong>.
                </p>
              ) : (
                <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
                  {displayedRailHistory.map((item, idx) => (
                    <div
                      key={item.id}
                      className="group flex items-center gap-2.5 rounded-xl p-1 hover:bg-muted/60 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => handleOpenDestination(item)}
                        className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                      >
                        <div className="h-11 w-11 rounded-xl overflow-hidden shrink-0 border border-border/60 bg-muted">
                          <DestinationPhoto
                            label={item.label}
                            coords={item.location?.value}
                            fallback={HERO_SCENES[idx % HERO_SCENES.length].image}
                            alt={item.label}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-xs font-bold text-foreground truncate group-hover:text-[#1B9EB2] transition-colors">
                            {item.label}
                          </p>
                          <p className="font-mono text-[10px] text-muted-foreground mt-0.5 truncate">
                            {item.tripId ? "Open Trip" : "Plan Again"}
                            {item.searchedAt
                              ? ` · ${new Date(
                                  item.searchedAt
                                ).toLocaleDateString()}`
                              : ""}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => removeSearchItem(item.id)}
                        title="Remove search"
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-muted-foreground hover:text-destructive transition-all shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}

                  {hasMoreRailHistory && (
                    <button
                      type="button"
                      disabled={loadingMoreHistory}
                      onClick={async () => {
                        if (
                          railHistoryLimit >= searchHistory.length &&
                          hasMoreHistory
                        ) {
                          await loadMoreHistory();
                        }
                        setRailHistoryLimit((prev) => prev + 5);
                      }}
                      className="w-full py-1.5 rounded-xl border border-border/70 text-[11px] font-semibold text-[#1B9EB2] hover:bg-muted/60 transition-colors"
                    >
                      {loadingMoreHistory ? "Loading..." : "Load earlier"}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
