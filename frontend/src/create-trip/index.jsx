import { Button } from "@/components/ui/button";
import {
  AI_PROMPT,
  SelectBudgetOptions,
  SelectTravelesList,
} from "@/constants/options";
import { POPULAR_DESTINATIONS, CURATED_SHOWCASE } from "@/components/landing/LandingData";
import { chatSession, parseTripJson } from "@/service/AIModal";
import {
  geocodePlace,
  getPlacePhotoUrl,
  hasMapboxToken,
  searchPlaces,
} from "@/service/GlobalApi";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/service/firebaseConfig";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Compass,
  History,
  Hotel,
  Loader2,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Route,
  Search,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";

const DAY_PRESETS = [2, 3, 5, 7, 10];

const BUDGET_TAGS = {
  Cheap: "$ · Smart value",
  Moderate: "$$ · Balanced",
  Luxury: "$$$ · Top tier",
};

const QUICK_DESTINATIONS = [
  ...POPULAR_DESTINATIONS.map((d) => ({
    name: d.name,
    label: d.label,
    coords: d.coords,
    fallbackImage: d.fallbackImage,
    preferFallback: Boolean(d.preferFallback),
  })),
  ...CURATED_SHOWCASE.slice(0, 2).map((d) => ({
    name: d.title,
    label: d.label,
    coords: d.coords,
    fallbackImage: d.fallbackImage,
    preferFallback: false,
  })),
];

function getPaceLabel(days) {
  if (!days || !Number.isFinite(days)) return "Pick 1 to 10 days";
  if (days <= 2) return "Quick getaway";
  if (days <= 4) return "Balanced highlights";
  if (days <= 7) return "Full scenic loop";
  return "Deep multi-stop trip";
}

function StepBadge({ number, complete }) {
  return (
    <span
      className={`h-7 w-7 rounded-lg font-mono text-xs font-bold inline-flex items-center justify-center shrink-0 transition-colors ${
        complete
          ? "bg-[#1B9EB2] text-white shadow-sm"
          : "bg-[#0E3F4E] text-white dark:bg-zinc-800"
      }`}
    >
      {complete ? <Check className="h-3.5 w-3.5" /> : number}
    </span>
  );
}

function CreateTrip() {
  const { user, requestLogin, recordSearch, searchHistory, refreshUserData } =
    useAuth();
  const routerLocation = useLocation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({});
  const [destinationQuery, setDestinationQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState("/Wenchi%20Lake.webp");

  const searchBoxRef = useRef(null);
  const searchInputRef = useRef(null);
  const skipNextFetchRef = useRef(false);

  const handleInputChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Pre-fill destination, days, and budget when coming from Landing / Sidebar / Dashboard
  useEffect(() => {
    const state = routerLocation.state;
    if (!state) return;

    const prefillLoc = state.prefillLocation;
    if (prefillLoc?.label) {
      skipNextFetchRef.current = true;
      setDestinationQuery(prefillLoc.label);
      setSuggestions([]);
      setShowSuggestions(false);
    }

    setFormData((prev) => ({
      ...prev,
      ...(prefillLoc?.label ? { location: prefillLoc } : {}),
      ...(state.prefillDays ? { noOfDays: String(state.prefillDays) } : {}),
      ...(state.prefillBudget ? { budget: state.prefillBudget } : {}),
    }));
  }, [routerLocation.state]);

  // Update preview photo for the sticky trip summary card
  useEffect(() => {
    const label = formData?.location?.label || destinationQuery.trim();
    if (!label) {
      setPreviewPhoto("/Wenchi%20Lake.webp");
      return;
    }

    const matchedPreset = QUICK_DESTINATIONS.find(
      (item) =>
        item.label.toLowerCase() === label.toLowerCase() ||
        item.name.toLowerCase() === label.toLowerCase()
    );
    if (matchedPreset?.preferFallback) {
      setPreviewPhoto(matchedPreset.fallbackImage);
      return;
    }

    const fallbackUrl = matchedPreset?.fallbackImage || "/Wenchi%20Lake.webp";
    setPreviewPhoto(fallbackUrl);

    if (!formData?.location?.label) return;

    let active = true;
    getPlacePhotoUrl(label, formData.location.value)
      .then((url) => {
        if (
          active &&
          url &&
          url !== "/placeholder.jpg" &&
          !url.includes("api.mapbox.com") &&
          !url.includes("/api/places/static-map")
        ) {
          setPreviewPhoto(url);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [formData?.location, destinationQuery]);

  // Close destination dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced Mapbox destination autocomplete
  useEffect(() => {
    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false;
      return;
    }

    const trimmed = destinationQuery.trim();
    if (trimmed.length < 2 || !hasMapboxToken()) {
      setSuggestions([]);
      setSearchingPlaces(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearchingPlaces(true);
      try {
        const results = await searchPlaces(trimmed, controller.signal);
        setSuggestions(results);
        setShowSuggestions(true);
      } catch (err) {
        if (err?.name !== "CanceledError" && err?.code !== "ERR_CANCELED") {
          console.error("Mapbox search error:", err);
        }
      } finally {
        setSearchingPlaces(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [destinationQuery]);

  const applyDestination = (label, locationPayload) => {
    skipNextFetchRef.current = true;
    setDestinationQuery(label);
    setSuggestions([]);
    setShowSuggestions(false);
    handleInputChange("location", locationPayload);
  };

  const handleSelectSuggestion = (item) => {
    const locationPayload = {
      label: item.label,
      value: item.value,
    };
    applyDestination(item.label, locationPayload);

    if (user?.email) {
      recordSearch({
        label: item.label,
        location: locationPayload,
      });
    }
  };

  const clearDestination = () => {
    setDestinationQuery("");
    setSuggestions([]);
    setShowSuggestions(false);
    handleInputChange("location", null);
    searchInputRef.current?.focus();
  };

  const parsedDays = Number(formData?.noOfDays);
  const hasValidDays =
    Boolean(formData?.noOfDays) &&
    Number.isFinite(parsedDays) &&
    parsedDays >= 1 &&
    parsedDays <= 10;
  const hasDestination = Boolean(
    formData?.location?.label || destinationQuery.trim()
  );
  const hasBudget = Boolean(formData?.budget);
  const hasTraveler = Boolean(formData?.traveler);

  const completedSteps = [
    hasDestination,
    hasValidDays,
    hasBudget,
    hasTraveler,
  ].filter(Boolean).length;

  const selectedTravelerOption = useMemo(
    () =>
      SelectTravelesList.find((item) => item.people === formData?.traveler) ||
      null,
    [formData?.traveler]
  );

  const stepDaysBy = (delta) => {
    const base = Number.isFinite(parsedDays) && parsedDays >= 1 ? parsedDays : 3;
    const next = Math.min(10, Math.max(1, base + delta));
    handleInputChange("noOfDays", String(next));
  };

  const resetAllPreferences = () => {
    setDestinationQuery("");
    setSuggestions([]);
    setShowSuggestions(false);
    setFormData({});
  };

  const jumpToStep = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const executeGenerateTrip = async (activeUser) => {
    let resolvedLocation = formData?.location;
    if (!resolvedLocation?.label && destinationQuery.trim()) {
      const geocoded = await geocodePlace(destinationQuery.trim());
      resolvedLocation = geocoded || {
        label: destinationQuery.trim(),
        value: null,
      };
    }

    const days = Number(formData?.noOfDays);
    if (
      !resolvedLocation?.label ||
      !formData?.noOfDays ||
      !formData?.budget ||
      !formData?.traveler
    ) {
      toast("Please fill in all trip details.");
      return;
    }

    if (!Number.isFinite(days) || days < 1 || days > 10) {
      toast("Please enter between 1 and 10 days.");
      return;
    }

    if (!db) {
      toast.error(
        "Firebase is not configured. Check your .env Firebase settings."
      );
      return;
    }

    const selectionPayload = {
      ...formData,
      location: resolvedLocation,
    };

    setLoading(true);
    toast("Please wait... Crafting your intelligent, curated plan...");

    const FINAL_PROMPT = AI_PROMPT.replace("{location}", resolvedLocation.label)
      .replace("{totalDays}", String(days))
      .replace("{traveler}", formData.traveler)
      .replace("{budget}", formData.budget)
      .replace("{totalDays}", String(days));

    try {
      const result = await chatSession.sendMessage(FINAL_PROMPT);
      const rawText = result?.response?.text();
      const parsedTrip = parseTripJson(rawText);
      await SaveAiTrip(parsedTrip, selectionPayload, activeUser);
    } catch (err) {
      console.error("Trip generation failed:", err);
      const message =
        err?.response?.data?.error?.message ||
        err?.message ||
        "Failed to generate trip. Please try again.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const OnGenerateTrip = async () => {
    if (!user) {
      requestLogin((signedInUser) => {
        executeGenerateTrip(signedInUser);
      });
      return;
    }
    await executeGenerateTrip(user);
  };

  const SaveAiTrip = async (parsedTrip, selectionPayload, activeUser) => {
    const email = activeUser?.email || user?.email;
    const docId = Date.now().toString();

    await setDoc(doc(db, "AITrips", docId), {
      userSelection: selectionPayload,
      tripData: parsedTrip,
      userEmail: email,
      id: docId,
      createdAt: Date.now(),
    });

    await recordSearch({
      label: selectionPayload.location.label,
      location: selectionPayload.location,
      noOfDays: selectionPayload.noOfDays,
      budget: selectionPayload.budget,
      traveler: selectionPayload.traveler,
      tripId: docId,
    });

    await refreshUserData(email);
    navigate("/view-trip/" + docId);
  };

  const mapboxConfigured = hasMapboxToken();
  const displayDestination =
    formData?.location?.label || destinationQuery.trim() || "Destination not set";

  return (
    <div
      className={`w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 ${
        user ? "pt-14 md:pt-5" : "pt-6 md:pt-8"
      }`}
    >
      {/* Structured Header & Completion Strip */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-border/70">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#1B9EB2]/10 border border-[#1B9EB2]/20 px-3 py-1 mb-2.5">
            <Compass className="h-3.5 w-3.5 text-[#1B9EB2]" />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1B9EB2]">
              Itinerary Builder
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            What are your travel{" "}
            <span className="text-[#1B9EB2]">preferences?</span>
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-muted-foreground max-w-2xl">
            Provide a few travel preferences and Planexa will craft an
            intelligent, curated itinerary tailored to your trip.
          </p>
        </div>

        <div className="shrink-0 flex items-center gap-3 rounded-2xl border border-border/80 bg-card px-4 py-2.5 shadow-sm">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Trip Setup
            </p>
            <p className="font-display text-sm font-bold text-foreground">
              {completedSteps} of 4 complete
            </p>
          </div>
          <div className="w-20 h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-[#1B9EB2] transition-all duration-300"
              style={{ width: `${(completedSteps / 4) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main 12-Column Interactive Layout */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Interactive Builder Steps */}
        <div className="lg:col-span-8 space-y-4">
          {/* Step 01: Destination Search */}
          <section
            id="step-destination"
            ref={searchBoxRef}
            className="relative rounded-2xl border border-border/80 bg-card p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2.5">
                <StepBadge number="01" complete={hasDestination} />
                <div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-foreground leading-tight">
                    What is your destination?
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Search any city, island, or landmark worldwide
                  </p>
                </div>
              </div>

              {formData?.location?.value && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#1B9EB2]/10 border border-[#1B9EB2]/20 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#1B9EB2]">
                  <MapPin className="h-3 w-3" />
                  Location locked
                </span>
              )}
            </div>

            <div className="relative">
              <div className="flex items-center gap-2.5 h-12 rounded-xl border border-input bg-background px-3.5 focus-within:border-[#1B9EB2] focus-within:ring-2 focus-within:ring-[#1B9EB2]/20 transition-all">
                {searchingPlaces ? (
                  <Loader2 className="h-4 w-4 text-[#1B9EB2] animate-spin shrink-0" />
                ) : (
                  <Search
                    className={`h-4 w-4 shrink-0 ${
                      hasDestination ? "text-[#1B9EB2]" : "text-muted-foreground"
                    }`}
                  />
                )}
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search destination (e.g., Paris, Tokyo, Addis Ababa)..."
                  value={destinationQuery}
                  onFocus={() => {
                    if (suggestions.length > 0) setShowSuggestions(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setShowSuggestions(false);
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDestinationQuery(val);
                    handleInputChange("location", null);
                  }}
                  className="w-full bg-transparent text-sm font-medium text-foreground placeholder:font-normal placeholder:text-muted-foreground/70 focus:outline-none"
                />
                {destinationQuery && (
                  <button
                    type="button"
                    onClick={clearDestination}
                    title="Clear destination"
                    className="h-7 w-7 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center transition-colors shrink-0"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {!mapboxConfigured && (
                <p className="text-xs text-[#1B9EB2] mt-2">
                  Live place autocomplete needs a configured search token in{" "}
                  <code>.env</code>, or enter any destination name manually.
                </p>
              )}

              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 z-30 mt-2 rounded-xl border border-border bg-popover text-popover-foreground shadow-xl max-h-64 overflow-y-auto">
                  {suggestions.map((item) => {
                    const isPicked = formData?.location?.label === item.label;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectSuggestion(item)}
                        className={`w-full text-left px-4 py-2.5 text-sm hover:bg-accent hover:text-accent-foreground flex items-center justify-between gap-2.5 border-b last:border-b-0 transition-colors ${
                          isPicked ? "bg-[#1B9EB2]/10" : ""
                        }`}
                      >
                        <span className="flex items-start gap-2.5 min-w-0">
                          <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#1B9EB2]" />
                          <span className="min-w-0">
                            <span className="block font-medium truncate">
                              {item.name}
                            </span>
                            {item.label !== item.name && (
                              <span className="block text-xs text-muted-foreground truncate">
                                {item.label}
                              </span>
                            )}
                          </span>
                        </span>
                        {isPicked && (
                          <Check className="h-4 w-4 text-[#1B9EB2] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recent Searches + Curated Quick Picks */}
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              {user && searchHistory.length > 0 ? (
                <>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <History className="h-3.5 w-3.5 text-[#1B9EB2]" />
                    Recent:
                  </span>
                  {searchHistory.slice(0, 4).map((item) => {
                    const active = destinationQuery === item.label;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          const loc = item.location || {
                            label: item.label,
                            value: null,
                          };
                          applyDestination(item.label, loc);
                        }}
                        className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                          active
                            ? "border-[#1B9EB2] bg-[#1B9EB2] text-white font-semibold"
                            : "border-border bg-muted/50 hover:border-[#1B9EB2]/50 hover:bg-[#1B9EB2]/10 text-foreground"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </>
              ) : (
                <>
                  <span className="text-xs font-medium text-muted-foreground">
                    Quick picks:
                  </span>
                  {QUICK_DESTINATIONS.slice(0, 4).map((item) => {
                    const active = destinationQuery === item.label;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() =>
                          applyDestination(item.label, {
                            label: item.label,
                            value: item.coords,
                          })
                        }
                        className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                          active
                            ? "border-[#1B9EB2] bg-[#1B9EB2] text-white font-semibold"
                            : "border-border bg-muted/50 hover:border-[#1B9EB2]/50 hover:bg-[#1B9EB2]/10 text-foreground"
                        }`}
                      >
                        {item.name}
                      </button>
                    );
                  })}
                </>
              )}
            </div>
          </section>

          {/* Step 02: Duration Selector */}
          <section
            id="step-days"
            className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2.5">
                <StepBadge number="02" complete={hasValidDays} />
                <div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-foreground leading-tight">
                    How many days are you planning your trip?
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {getPaceLabel(hasValidDays ? parsedDays : null)}
                  </p>
                </div>
              </div>

              <span className="font-mono text-[11px] text-muted-foreground">
                1–10 days max
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Interactive Numeric Stepper */}
              <div className="inline-flex items-center rounded-xl border border-input bg-background p-1 w-fit focus-within:border-[#1B9EB2] focus-within:ring-2 focus-within:ring-[#1B9EB2]/20 transition-all">
                <button
                  type="button"
                  onClick={() => stepDaysBy(-1)}
                  disabled={hasValidDays && parsedDays <= 1}
                  title="Decrease days"
                  className="h-9 w-9 rounded-lg flex items-center justify-center text-foreground hover:bg-muted disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <div className="flex items-center px-3 gap-1.5">
                  <input
                    type="number"
                    placeholder="3"
                    min={1}
                    max={10}
                    value={formData?.noOfDays || ""}
                    onChange={(e) => handleInputChange("noOfDays", e.target.value)}
                    className="w-12 text-center bg-transparent font-mono text-base font-bold text-foreground focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="text-xs font-medium text-muted-foreground">
                    {parsedDays === 1 ? "day" : "days"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => stepDaysBy(1)}
                  disabled={hasValidDays && parsedDays >= 10}
                  title="Increase days"
                  className="h-9 w-9 rounded-lg flex items-center justify-center text-foreground hover:bg-muted disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* One-Click Duration Presets */}
              <div className="flex flex-wrap items-center gap-2">
                {DAY_PRESETS.map((preset) => {
                  const selected = Number(formData?.noOfDays) === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleInputChange("noOfDays", String(preset))}
                      className={`px-3.5 py-2 rounded-xl font-mono text-xs font-semibold border transition-all ${
                        selected
                          ? "bg-[#1B9EB2] border-[#1B9EB2] text-white shadow-sm"
                          : "bg-background border-border hover:border-[#1B9EB2]/50 hover:bg-[#1B9EB2]/10 text-foreground"
                      }`}
                    >
                      {preset} Days
                    </button>
                  );
                })}
              </div>
            </div>

            {formData?.noOfDays && !hasValidDays && (
              <p className="mt-2 text-xs text-destructive">
                Please choose between 1 and 10 days for itinerary generation.
              </p>
            )}
          </section>

          {/* Step 03: Budget Tier */}
          <section
            id="step-budget"
            className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2.5">
                <StepBadge number="03" complete={hasBudget} />
                <div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-foreground leading-tight">
                    What is your budget?
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Tailors hotel recommendations and dining stops
                  </p>
                </div>
              </div>

              {hasBudget && (
                <span className="font-mono text-[11px] font-semibold text-[#1B9EB2]">
                  {formData.budget} Tier
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SelectBudgetOptions.map((item) => {
                const Icon = item.icon;
                const active = formData?.budget === item.title;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleInputChange("budget", item.title)}
                    className={`group text-left p-4 rounded-xl border transition-all focus:outline-none focus:ring-2 focus:ring-[#1B9EB2]/30 ${
                      active
                        ? "border-[#1B9EB2] bg-[#1B9EB2]/[0.06] ring-2 ring-[#1B9EB2]/20 shadow-md -translate-y-0.5"
                        : "border-border bg-background hover:border-[#1B9EB2]/50 hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div
                        className={`h-10 w-10 rounded-xl flex items-center justify-center transition-colors ${
                          active
                            ? "bg-[#1B9EB2] text-white"
                            : item.iconStyle
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span
                        className={`h-5 w-5 rounded-full border flex items-center justify-center transition-colors ${
                          active
                            ? "border-[#1B9EB2] bg-[#1B9EB2] text-white"
                            : "border-border/80 bg-transparent text-transparent"
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    </div>

                    <p className="font-display font-bold text-base text-foreground">
                      {item.title}
                    </p>
                    <p className="font-mono text-[10px] font-semibold text-[#1B9EB2] mt-0.5">
                      {BUDGET_TAGS[item.title]}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 04: Travel Group */}
          <section
            id="step-travelers"
            className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2.5">
                <StepBadge number="04" complete={hasTraveler} />
                <div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-foreground leading-tight">
                    Who are you traveling with?
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Balances daily pace, stays, and group activities
                  </p>
                </div>
              </div>

              {selectedTravelerOption && (
                <span className="font-mono text-[11px] font-semibold text-[#1B9EB2]">
                  {selectedTravelerOption.title}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {SelectTravelesList.map((item) => {
                const Icon = item.icon;
                const active = formData?.traveler === item.people;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleInputChange("traveler", item.people)}
                    className={`group text-left p-3.5 rounded-xl border transition-all focus:outline-none focus:ring-2 focus:ring-[#1B9EB2]/30 ${
                      active
                        ? "border-[#1B9EB2] bg-[#1B9EB2]/[0.06] ring-2 ring-[#1B9EB2]/20 shadow-md -translate-y-0.5"
                        : "border-border bg-background hover:border-[#1B9EB2]/50 hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div
                        className={`h-9 w-9 rounded-xl flex items-center justify-center transition-colors ${
                          active
                            ? "bg-[#1B9EB2] text-white"
                            : item.iconStyle
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <span
                        className={`h-5 w-5 rounded-full border flex items-center justify-center transition-colors ${
                          active
                            ? "border-[#1B9EB2] bg-[#1B9EB2] text-white"
                            : "border-border/80 bg-transparent text-transparent"
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    </div>

                    <p className="font-display font-bold text-sm text-foreground">
                      {item.title}
                    </p>
                    <p className="font-mono text-[10px] font-semibold text-[#1B9EB2] mt-0.5">
                      {item.people === "1" ? "1 Guest" : item.people}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 leading-snug">
                      {item.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Sticky Live Trip Blueprint Panel */}
        <aside className="lg:col-span-4 lg:sticky lg:top-5">
          <div className="rounded-2xl border border-border/80 bg-card shadow-md overflow-hidden">
            {/* Scenic Preview Banner */}
            <div className="relative h-36 bg-[#0E3F4E] overflow-hidden">
              <img
                src={previewPhoto}
                onError={(e) => {
                  e.currentTarget.src = "/Wenchi%20Lake.webp";
                }}
                alt={displayDestination}
                className="h-full w-full object-cover transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#082934]/95 via-[#0E3F4E]/50 to-black/20" />

              <div className="relative z-10 h-full p-4 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider">
                    Trip Blueprint
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                      completedSteps === 4
                        ? "bg-[#1B9EB2] text-white"
                        : "bg-black/35 text-white/85"
                    }`}
                  >
                    {completedSteps === 4 ? "Ready" : `${completedSteps}/4`}
                  </span>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-white/75">
                    Selected Destination
                  </p>
                  <p className="font-display text-base font-bold leading-tight truncate mt-0.5">
                    {displayDestination}
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Checklist Summary */}
            <div className="p-4 space-y-4">
              <div className="space-y-2">
                {[
                  {
                    id: "step-destination",
                    icon: MapPin,
                    label: "Destination",
                    value: hasDestination ? displayDestination : "Choose a place",
                    done: hasDestination,
                  },
                  {
                    id: "step-days",
                    icon: CalendarDays,
                    label: "Duration",
                    value: hasValidDays
                      ? `${parsedDays} ${parsedDays === 1 ? "Day" : "Days"}`
                      : "Select 1–10 days",
                    done: hasValidDays,
                  },
                  {
                    id: "step-budget",
                    icon: Wallet,
                    label: "Budget",
                    value: hasBudget ? `${formData.budget} Tier` : "Pick a tier",
                    done: hasBudget,
                  },
                  {
                    id: "step-travelers",
                    icon: Users,
                    label: "Travel Group",
                    value: selectedTravelerOption
                      ? `${selectedTravelerOption.title} (${selectedTravelerOption.people})`
                      : "Select companions",
                    done: hasTraveler,
                  },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() => jumpToStep(row.id)}
                      className="w-full flex items-center justify-between gap-2.5 rounded-xl border border-border/60 bg-muted/30 hover:bg-muted/65 hover:border-[#1B9EB2]/40 px-3 py-2 text-left transition-colors"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                            row.done
                              ? "bg-[#1B9EB2]/15 text-[#1B9EB2]"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                            {row.label}
                          </span>
                          <span
                            className={`block text-xs font-semibold truncate ${
                              row.done
                                ? "text-foreground"
                                : "text-muted-foreground font-normal"
                            }`}
                          >
                            {row.value}
                          </span>
                        </span>
                      </span>

                      <span
                        className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 ${
                          row.done
                            ? "bg-[#1B9EB2] text-white"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {row.done ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <ArrowRight className="h-3 w-3" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* What's Included */}
              <div className="rounded-xl bg-[#F3F8F9] dark:bg-zinc-900/70 border border-border/60 p-3 space-y-1.5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1B9EB2]">
                  Included in Your Plan
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground pt-0.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Hotel className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0" />
                    Curated Stays
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Route className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0" />
                    Daily Route
                  </span>
                </div>
              </div>

              {/* Generate Action */}
              <div className="space-y-2 pt-1">
                <Button
                  disabled={loading}
                  onClick={OnGenerateTrip}
                  className="w-full h-11 rounded-full brand-gradient-btn font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-[#1B9EB2]/20"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Crafting Itinerary...</span>
                    </>
                  ) : (
                    <>
                      <span>Generate Trip</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>

                {completedSteps > 0 && !loading && (
                  <button
                    type="button"
                    onClick={resetAllPreferences}
                    className="w-full py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset preferences
                  </button>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default CreateTrip;
