import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import {
  CURATED_SHOWCASE,
  POPULAR_DESTINATIONS,
} from "@/components/landing/LandingData";
import {
  geocodePlace,
  getPlacePhotoUrl,
  hasMapboxToken,
  searchPlaces,
} from "@/service/GlobalApi";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  MapPin,
  Search,
  Star,
  Wallet,
} from "lucide-react";

const BUDGET_FILTERS = ["All", "Cheap", "Moderate", "Luxury"];
const EXPLORE_PAGE_SIZE = 6;

function ExplorePhoto({ label, coords, fallback, alt, className }) {
  const [src, setSrc] = useState(fallback || "/placeholder.jpg");

  useEffect(() => {
    setSrc(fallback || "/placeholder.jpg");
    if (!label) return;
    let active = true;
    getPlacePhotoUrl(label, coords).then((url) => {
      if (active && url && url !== "/placeholder.jpg") {
        setSrc(url);
      }
    });
    return () => {
      active = false;
    };
  }, [label, coords, fallback]);

  return (
    <img
      src={src}
      onError={(e) => {
        e.currentTarget.src = fallback || "/placeholder.jpg";
      }}
      alt={alt || label}
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
}

function Explore() {
  const { user, recordSearch } = useAuth();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [selectedLoc, setSelectedLoc] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const [budgetFilter, setBudgetFilter] = useState("All");
  const [preferredDays, setPreferredDays] = useState(4);
  const [currentPage, setCurrentPage] = useState(1);

  const searchWrapRef = useRef(null);
  const skipAutocompleteRef = useRef(false);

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

    const trimmed = query.trim();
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
  }, [query]);

  const destinations = useMemo(
    () => [
      ...POPULAR_DESTINATIONS.map((item) => ({
        id: item.label,
        title: item.name,
        country: item.country,
        label: item.label,
        subtitle:
          "Crater lake views, highland eco lodges, and mapped scenic viewpoints",
        days: item.days,
        budget: item.budget,
        rating: item.rating,
        coords: item.coords,
        fallback: item.fallbackImage,
        preferFallback: item.preferFallback,
      })),
      ...CURATED_SHOWCASE.map((item) => ({
        id: item.label,
        title: item.title,
        country: item.country,
        label: item.label,
        photoQuery: item.photoQuery,
        subtitle: item.subtitle,
        days: item.days,
        budget: item.budget,
        rating: item.rating,
        coords: item.coords,
        fallback: item.fallbackImage,
      })),
    ],
    []
  );

  const visibleDestinations = useMemo(() => {
    if (budgetFilter === "All") return destinations;
    return destinations.filter((item) => item.budget === budgetFilter);
  }, [destinations, budgetFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(visibleDestinations.length / EXPLORE_PAGE_SIZE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedDestinations = useMemo(() => {
    const start = (safePage - 1) * EXPLORE_PAGE_SIZE;
    return visibleDestinations.slice(start, start + EXPLORE_PAGE_SIZE);
  }, [visibleDestinations, safePage]);

  const handlePlanSubmit = async (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      navigate("/create-trip", {
        state: {
          prefillDays: preferredDays,
          prefillBudget: budgetFilter === "All" ? "Moderate" : budgetFilter,
        },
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
        prefillDays: preferredDays,
        prefillBudget: budgetFilter === "All" ? "Moderate" : budgetFilter,
      },
    });
  };

  const handlePickDestination = (item) => {
    const loc = { label: item.label, value: item.coords || null };
    if (user?.email) {
      recordSearch({ label: item.label, location: loc });
    }
    navigate("/create-trip", {
      state: {
        prefillLocation: loc,
        prefillDays: item.days || preferredDays,
        prefillBudget: item.budget || "Moderate",
      },
    });
  };

  return (
    <div
      className={`${
        user ? "pt-4 md:pt-6" : "pt-8"
      } pb-12 px-4 sm:px-6 lg:px-8 w-full max-w-[1440px] space-y-6`}
    >
      {/* Page Header & Search Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#267A88]/10 border border-[#267A88]/20 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#267A88] dark:text-[#7CE4F2]">
            <Compass className="h-3 w-3" />
            <span>Destination Directory</span>
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Explore Destinations
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-xl">
            Browse curated getaways or search any city, island, or crater lake
            to build an instant day-by-day itinerary.
          </p>
        </div>

        {/* Custom Place Quick Search */}
        <form
          onSubmit={handlePlanSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto"
        >
          <div
            ref={searchWrapRef}
            className="relative flex-1 sm:w-72 md:w-80"
          >
            <MapPin className="h-4 w-4 text-[#1B9EB2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onFocus={() => {
                if (suggestions.length > 0) setShowDropdown(true);
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedLoc(null);
              }}
              placeholder="Search custom destination..."
              className="w-full h-11 pl-10 pr-3 rounded-xl bg-card border border-slate-200/90 dark:border-zinc-800 shadow-sm text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#267A88]"
            />

            {showDropdown && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-50 mt-2 rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl max-h-60 overflow-y-auto">
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      skipAutocompleteRef.current = true;
                      setQuery(item.label);
                      setSelectedLoc({
                        label: item.label,
                        value: item.value,
                      });
                      setSuggestions([]);
                      setShowDropdown(false);
                    }}
                    className="w-full text-left px-3.5 py-2.5 text-xs hover:bg-accent flex items-start gap-2 border-b last:border-b-0"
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
          </div>

          <Button
            type="submit"
            className="h-11 rounded-xl bg-[#267A88] hover:bg-[#1B9EB2] text-white px-5 text-xs sm:text-sm font-semibold gap-2 shadow-sm shrink-0"
          >
            <Search className="h-4 w-4" />
            <span>Plan Trip</span>
          </Button>
        </form>
      </div>

      {/* Filter Pills + Default Trip Pace */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground mr-1">
            <Wallet className="h-3.5 w-3.5 text-[#1B9EB2]" />
            Budget tier:
          </span>
          {BUDGET_FILTERS.map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => {
                setBudgetFilter(tier);
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                budgetFilter === tier
                  ? "bg-[#267A88] text-white shadow-sm"
                  : "bg-slate-100 dark:bg-zinc-900 text-muted-foreground hover:text-foreground"
              }`}
            >
              {tier}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <CalendarDays className="h-3.5 w-3.5 text-[#1B9EB2]" />
          <span className="text-muted-foreground">Default stay:</span>
          <input
            type="number"
            min={1}
            max={10}
            value={preferredDays}
            onChange={(e) => setPreferredDays(Number(e.target.value) || 1)}
            aria-label="Default trip days"
            className="w-12 h-8 px-2 rounded-lg border border-input bg-background font-mono text-xs text-center focus:outline-none focus:border-[#267A88]"
          />
          <span className="text-muted-foreground">days</span>
        </div>
      </div>

      {/* Destinations Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {paginatedDestinations.map((item) => (
          <div
            key={item.id}
            className="group rounded-3xl border border-slate-200/85 dark:border-zinc-800 bg-card overflow-hidden shadow-sm hover:shadow-xl hover:border-[#1B9EB2]/50 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="relative h-52 overflow-hidden bg-zinc-900">
                <ExplorePhoto
                  label={
                    item.preferFallback ? null : item.photoQuery || item.label
                  }
                  coords={item.coords}
                  fallback={item.fallback}
                  alt={item.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

                <span className="absolute top-3 left-3 rounded-full bg-black/50 backdrop-blur-md border border-white/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                  {item.days} Days · {item.budget}
                </span>

                <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 text-slate-900 px-2.5 py-0.5 font-mono text-[11px] font-bold shadow-sm">
                  <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                  {item.rating}
                </span>

                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <h2 className="font-display text-lg font-bold leading-tight truncate">
                    {item.title}
                  </h2>
                  <p className="inline-flex items-center gap-1 text-xs text-white/85 mt-0.5">
                    <MapPin className="h-3 w-3 text-[#8CE8F5]" />
                    <span>{item.country}</span>
                  </p>
                </div>
              </div>

              <div className="p-4 pb-2">
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-2">
                  {item.subtitle}
                </p>
              </div>
            </div>

            <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-muted-foreground">
                Curated Route &amp; Stays
              </span>
              <button
                type="button"
                onClick={() => handlePickDestination(item)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#267A88] hover:bg-[#1B9EB2] text-white px-4 py-2 text-xs font-semibold transition-colors"
              >
                <span>Plan Trip</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-border/70">
          <p className="font-mono text-xs text-muted-foreground">
            Showing {(safePage - 1) * EXPLORE_PAGE_SIZE + 1}–
            {Math.min(
              safePage * EXPLORE_PAGE_SIZE,
              visibleDestinations.length
            )}{" "}
            of {visibleDestinations.length} destinations
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="h-9 px-3 rounded-full border border-border bg-card text-xs font-semibold text-foreground hover:border-[#1B9EB2] disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1 transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>
            <span className="font-mono text-xs font-semibold px-2">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="h-9 px-3.5 rounded-full bg-[#267A88] hover:bg-[#1B9EB2] text-white text-xs font-semibold disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1 transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Explore;
