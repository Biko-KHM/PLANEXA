import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  motion as Motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookmarkCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Hotel,
  LayoutDashboard,
  Loader2,
  MapPin,
  Play,
  Search,
  Star,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/context/auth-context";
import {
  geocodePlace,
  getPlacePhotoUrl,
  hasMapboxToken,
  searchPlaces,
} from "@/service/GlobalApi";
import {
  CURATED_SHOWCASE,
  HERO_SCENES,
  POPULAR_DESTINATIONS,
} from "./LandingData";

const HERO_FEATURE_HIGHLIGHTS = [
  { icon: MapPin, title: "Autocomplete", sub: "Global places" },
  { icon: Hotel, title: "Smart Stays", sub: "Every budget" },
  { icon: BookmarkCheck, title: "Saved History", sub: "Per-email sync" },
];

function FeaturedDestinationCard({ item, onSelect }) {
  const [photo, setPhoto] = useState(item.fallbackImage);

  useEffect(() => {
    if (item.preferFallback) return;
    let active = true;
    getPlacePhotoUrl(item.photoQuery || item.label, item.coords).then((url) => {
      if (active && url && url !== "/placeholder.jpg") {
        setPhoto(url);
      }
    });
    return () => {
      active = false;
    };
  }, [item]);

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className="group relative h-44 sm:h-[200px] w-full rounded-2xl overflow-hidden border border-border/70 bg-card shadow-md text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B9EB2] transition-transform duration-300 hover:-translate-y-1"
    >
      <img
        src={photo}
        onError={(e) => {
          e.currentTarget.src = item.fallbackImage;
        }}
        alt={item.label}
        decoding="async"
        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />

      <span className="absolute top-2.5 right-2.5 h-7 w-7 rounded-full bg-white/25 backdrop-blur-md border border-white/40 flex items-center justify-center text-white group-hover:bg-[#1B9EB2] group-hover:border-[#1B9EB2] transition-colors">
        <ArrowUpRight className="h-3.5 w-3.5" />
      </span>

      <div className="absolute inset-x-0 bottom-0 p-3 flex items-end justify-between gap-2 text-white">
        <div className="min-w-0">
          <p className="font-display text-sm font-bold leading-tight truncate">
            {item.name}
          </p>
          <p className="font-mono text-[10px] text-white/80 mt-0.5 truncate">
            {item.days} Days · {item.budget}
          </p>
        </div>

        <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-card text-foreground dark:bg-zinc-900 dark:text-white px-2 py-0.5 font-mono text-[10px] font-semibold shadow-sm">
          <Star className="h-2.5 w-2.5 text-[#1B9EB2] fill-[#1B9EB2]" />
          {item.rating}
        </span>
      </div>
    </button>
  );
}

function HeroSection() {
  const { user, recordSearch } = useAuth();
  const navigate = useNavigate();
  const heroRef = useRef(null);

  const [query, setQuery] = useState("");
  const [selectedLoc, setSelectedLoc] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState("Moderate");
  const [activeScene, setActiveScene] = useState(0);
  const [prevScene, setPrevScene] = useState(0);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [videoScene, setVideoScene] = useState(null);
  const [videoLoaded, setVideoLoaded] = useState(false);

  const openSceneVideo = (scene) => {
    setVideoLoaded(false);
    setVideoScene(scene);
  };

  const searchWrapRef = useRef(null);
  const skipAutocompleteRef = useRef(false);

  const featuredDestinations = useMemo(
    () => [
      ...POPULAR_DESTINATIONS,
      ...CURATED_SHOWCASE.map((item) => ({
        ...item,
        name: item.title,
      })),
    ],
    []
  );

  const visibleDestinations = useMemo(
    () =>
      Array.from(
        { length: 4 },
        (_, i) =>
          featuredDestinations[
          (carouselIndex + i) % featuredDestinations.length
          ]
      ),
    [carouselIndex, featuredDestinations]
  );

  const selectScene = (nextIndex) => {
    setActiveScene((current) => {
      const resolved =
        typeof nextIndex === "function" ? nextIndex(current) : nextIndex;
      if (resolved !== current) {
        setPrevScene(current);
      }
      return resolved;
    });
  };

  // Pixel-space scrollY (eliminates 0..1 quantization jitter)
  const { scrollY } = useScroll();
  const smoothScrollY = useSpring(scrollY, {
    stiffness: 160,
    damping: 32,
    mass: 0.35,
    restDelta: 0.1,
  });

  // Backdrop subtle parallax (oversized -inset-y-6 wrapper prevents edge gaps at any scroll offset)
  const bgScale = useTransform(smoothScrollY, [0, 750], [1.02, 1.1]);
  const bgParallaxY = useTransform(smoothScrollY, [0, 750], [-10, 18]);

  // Plane flight trajectory (strictly scroll-driven, no hover tilt):
  // Desktop climbs above Trip days; Mobile starts minimized at the video button and climbs upward
  const planeScrollX = useTransform(smoothScrollY, [0, 580], [0, 390]);
  const planeScrollY = useTransform(smoothScrollY, [0, 580], [0, -295]);
  const planeScrollScale = useTransform(smoothScrollY, [0, 580], [1, 0.72]);
  const planeScrollRotate = useTransform(smoothScrollY, [0, 260, 580], [2, -6, -12]);

  const mobilePlaneX = useTransform(smoothScrollY, [0, 380], [0, 175]);
  const mobilePlaneY = useTransform(smoothScrollY, [0, 380], [0, -165]);
  const mobilePlaneScale = useTransform(smoothScrollY, [0, 380], [0.95, 0.65]);
  const mobilePlaneRotate = useTransform(smoothScrollY, [0, 180, 380], [4, -5, -11]);

  useEffect(() => {
    const idleWarmup = window.setTimeout(() => {
      const nextIdx = (activeScene + 1) % HERO_SCENES.length;
      const preload = new window.Image();
      preload.decoding = "async";
      preload.src = HERO_SCENES[nextIdx].image;
    }, 900);
    return () => window.clearTimeout(idleWarmup);
  }, [activeScene]);

  useEffect(() => {
    if (videoScene) return undefined;
    const timer = setInterval(() => {
      selectScene((prev) => (prev + 1) % HERO_SCENES.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [videoScene]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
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
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleQuickPlanSubmit = async (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      navigate("/create-trip", {
        state: { prefillDays: days, prefillBudget: budget },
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
        prefillDays: days,
        prefillBudget: budget,
      },
    });
  };

  const handleSelectPopular = (item) => {
    const loc = { label: item.label, value: item.coords };
    if (user?.email) {
      recordSearch({ label: item.label, location: loc });
    }
    navigate("/create-trip", {
      state: {
        prefillLocation: loc,
        prefillDays: item.days,
        prefillBudget: item.budget,
      },
    });
  };

  const currentScene = HERO_SCENES[activeScene];

  return (
    <div className="w-full bg-background border-b border-border/70">
      <section ref={heroRef} className="relative w-full overflow-x-clip">
        {/* Shared SVG clip path shaping the desktop organic scenic bay */}
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <defs>
            <clipPath id="hero-organic-bay" clipPathUnits="objectBoundingBox">
              <path d="M 0.44,0 L 0.95,0 C 0.985,0 1,0.025 1,0.07 L 1,0.93 C 1,0.975 0.985,1 0.95,1 L 0.14,1 C 0.06,0.92 0.01,0.76 0.01,0.56 C 0.01,0.34 0.10,0.22 0.24,0.18 C 0.36,0.15 0.39,0.06 0.44,0 Z" />
            </clipPath>
          </defs>
        </svg>

        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-4 sm:pt-6 pb-8 lg:pb-10">
          {/* Upper Showcase Fold */}
          <div className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-0">
            {/* Left Editorial Headline & CTAs */}
            <div className="lg:col-span-5 relative z-20 space-y-5 lg:pr-4 lg:pb-4 lg:pointer-events-none">
              <Motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="inline-flex items-center gap-2.5 lg:pointer-events-auto"
              >
                <span className="font-display text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#1B9EB2] leading-none select-none">
                  Explore. Dream. Discover.
                </span>
                <svg
                  viewBox="0 0 84 22"
                  fill="none"
                  className="w-[70px] sm:w-[82px] h-[20px] shrink-0 overflow-visible text-[#1B9EB2]"
                  aria-hidden="true"
                >
                  <path
                    d="M2 18 C 20 5, 40 3, 56 9"
                    stroke="currentColor"
                    strokeOpacity="0.55"
                    strokeWidth="1.5"
                    strokeDasharray="2.5 3.5"
                    strokeLinecap="round"
                  />
                  <g transform="translate(69 9.5) rotate(-4) scale(0.95)">
                    <path
                      d="M9 0 C 9 -0.65, 6.2 -1.25, 3 -1.2 L -2.5 -7.8 L -4.2 -7.8 L -1.4 -1.3 L -5.6 -1.1 L -8.2 -3.8 L -9.2 -3.8 L -7.4 -0.7 L -8.2 0 L -7.4 0.7 L -9.2 3.8 L -8.2 3.8 L -5.6 1.1 L -1.4 1.3 L -4.2 7.8 L -2.5 7.8 L 3 1.2 C 6.2 1.25, 9 0.65, 9 0 Z"
                      fill="currentColor"
                    />
                  </g>
                </svg>
              </Motion.div>

              <Motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06 }}
                className="font-display text-4xl sm:text-[2.65rem] xl:text-[3.2rem] font-bold tracking-[-0.025em] leading-[1.06] text-foreground"
              >
                Discover the world{" "}
                <span className="relative inline-block mt-1 pb-1.5 font-editorial italic font-semibold tracking-[-0.015em] text-[1.04em] leading-[1.08]">
                  <span className="inline-block pr-2 hero-text-gradient">
                    crafted around you.
                  </span>
                  <svg
                    viewBox="0 0 260 12"
                    fill="none"
                    className="pointer-events-none block w-[86%] max-w-[270px] h-2.5 mt-0.5"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id="crafted-swoosh-gradient"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="0%"
                      >
                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
                        <stop offset="55%" stopColor="#1B9EB2" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.35" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 2 9 C 76 2.5, 176 2.5, 256 7.5"
                      stroke="url(#crafted-swoosh-gradient)"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </Motion.h1>

              <Motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.14 }}
                className="text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed"
              >
                Search any destination with Google place autocomplete, pick your
                days and budget tier, and unlock an intelligent curated plan
                with stays and mapped stops.
              </Motion.p>

              <Motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.22 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-[260px] sm:max-w-[480px] pt-1 lg:pointer-events-auto"
              >
                <Link
                  to="/create-trip"
                  className="w-full h-10 inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1B9EB2] hover:bg-[#158394] text-white px-4 text-xs font-semibold whitespace-nowrap shadow-md shadow-[#1B9EB2]/20 transition-colors"
                >
                  <span>Build Custom Itinerary</span>
                  <span className="h-6 w-6 rounded-full bg-white text-[#1B9EB2] flex items-center justify-center shrink-0">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>

                {user ? (
                  <Link to="/dashboard" className="w-full">
                    <Button
                      variant="outline"
                      className="w-full h-10 rounded-full px-4 text-xs font-semibold whitespace-nowrap gap-2 bg-background border-[#1B9EB2]/35 text-[#1B9EB2] hover:border-[#1B9EB2] hover:text-[#1B9EB2]"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0" />
                      <span>Open Dashboard</span>
                    </Button>
                  </Link>
                ) : (
                  <Link to="/login" className="w-full">
                    <Button
                      variant="outline"
                      className="w-full h-10 rounded-full px-4 text-xs font-semibold whitespace-nowrap gap-2 bg-background border-[#1B9EB2]/35 text-[#1B9EB2] hover:border-[#1B9EB2] hover:text-[#1B9EB2]"
                    >
                      <Compass className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0" />
                      <span>Sign In to Save Trips</span>
                    </Button>
                  </Link>
                )}
              </Motion.div>
            </div>

            {/* Right Curved Organic Scenic Photo Bay */}
            <div className="lg:col-span-7 relative z-30 lg:-ml-8 pointer-events-none">
              <div className="relative h-[270px] sm:h-[360px] lg:h-[435px]">
                {/* Mobile minimized 3D aircraft launching from the video button upward on scroll */}
                <Motion.div
                  style={{
                    x: mobilePlaneX,
                    y: mobilePlaneY,
                    scale: mobilePlaneScale,
                    rotate: mobilePlaneRotate,
                  }}
                  className="md:hidden absolute left-4 bottom-4 z-30 pointer-events-none select-none will-change-transform"
                >
                  <img
                    src="/plane3d.webp"
                    alt="Planexa 3D Aircraft"
                    decoding="async"
                    fetchPriority="high"
                    className="w-16 drop-shadow-[0_10px_14px_rgba(0,0,0,0.3)]"
                  />
                </Motion.div>

                {/* Scroll-only 3D aircraft launching above Trip days across the horizon */}
                <Motion.div
                  style={{
                    x: planeScrollX,
                    y: planeScrollY,
                    scale: planeScrollScale,
                    rotate: planeScrollRotate,
                  }}
                  className="hidden md:block absolute left-14 lg:left-24 xl:left-28 bottom-2 z-30 pointer-events-none select-none will-change-transform"
                >
                  <img
                    src="/plane3d.webp"
                    alt="Planexa 3D Aircraft"
                    decoding="async"
                    fetchPriority="high"
                    className="w-28 lg:w-36 xl:w-44 drop-shadow-[0_18px_24px_rgba(0,0,0,0.34)]"
                  />
                </Motion.div>

                {/* Compact circular glassy play button opening active destination video */}
                <button
                  type="button"
                  onClick={() => openSceneVideo(currentScene)}
                  aria-label={`Watch destination video for ${currentScene.title}`}
                  className="group pointer-events-auto cursor-pointer flex items-center justify-center absolute left-3 lg:-left-1 bottom-3 sm:bottom-8 z-40 h-14 w-14 sm:h-[62px] sm:w-[62px] rounded-full bg-[#1B9EB2]/20 backdrop-blur-sm border border-[#1B9EB2]/30 shadow-lg hover:bg-[#1B9EB2]/30 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B9EB2]"
                >
                  <span className="h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-card border border-border/80 shadow-md flex items-center justify-center text-[#1B9EB2] group-hover:scale-105 transition-transform">
                    <Play className="h-4 w-4 text-[#1B9EB2] fill-[#1B9EB2] ml-0.5" />
                  </span>
                </button>

                {/* Clipped organic showcase viewport */}
                <div className="h-full w-full rounded-3xl lg:rounded-none hero-organic-clip overflow-hidden relative bg-muted shadow-2xl">
                  <Motion.div
                    style={{ scale: bgScale, y: bgParallaxY }}
                    className="absolute -inset-y-6 inset-x-0 pointer-events-none will-change-transform"
                  >
                    {HERO_SCENES.map((scene, idx) => {
                      const isCurrent = idx === activeScene;
                      const isPrevious =
                        idx === prevScene && prevScene !== activeScene;
                      if (!isCurrent && !isPrevious) return null;

                      return (
                        <Motion.img
                          key={scene.id}
                          src={scene.image}
                          alt={scene.title}
                          decoding="async"
                          fetchPriority={idx === 0 ? "high" : "auto"}
                          style={{
                            objectPosition: scene.objectPosition || "center",
                            zIndex: isCurrent ? 2 : 1,
                          }}
                          initial={
                            isCurrent && prevScene !== activeScene
                              ? { opacity: 0, scale: 1.04 }
                              : false
                          }
                          animate={
                            isCurrent
                              ? { opacity: 1, scale: 1 }
                              : { opacity: 1, scale: 1.02 }
                          }
                          transition={{
                            duration: isCurrent ? 0.85 : 0.35,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="absolute inset-0 h-full w-full object-cover brightness-[0.98] contrast-[1.04] saturate-[1.06]"
                        />
                      );
                    })}
                  </Motion.div>
                  <div className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-tr from-black/20 via-transparent to-black/10" />
                </div>

                {/* Floating top-right Scene & Account Sync Glass Card */}
                <div className="pointer-events-auto hidden sm:block absolute top-4 right-4 z-20 w-52 rounded-2xl border border-white/45 dark:border-white/15 bg-card/90 dark:bg-zinc-900/90 backdrop-blur-md p-3.5 shadow-xl">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex -space-x-2">
                      {HERO_SCENES.slice(0, 3).map((scene) => (
                        <img
                          key={scene.id}
                          src={scene.image}
                          alt=""
                          decoding="async"
                          className="h-6 w-6 rounded-full border-2 border-card object-cover"
                        />
                      ))}
                    </div>
                    <span className="rounded-full bg-[#1B9EB2] px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                      {user ? "Synced" : "4 Destinations"}
                    </span>
                  </div>

                  <p className="mt-2 font-display text-xs font-bold text-foreground truncate">
                    {currentScene.location}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {currentScene.title}
                  </p>

                  <div className="mt-2.5 pt-2 border-t border-border/70 flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        selectScene(
                          (prev) =>
                            (prev - 1 + HERO_SCENES.length) % HERO_SCENES.length
                        )
                      }
                      aria-label="Previous destination"
                      className="p-0.5 text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>

                    <div className="flex items-center gap-1">
                      {HERO_SCENES.map((scene, idx) => (
                        <button
                          key={scene.id}
                          type="button"
                          onClick={() => selectScene(idx)}
                          aria-label={scene.title}
                          className={`h-1.5 rounded-full transition-all ${idx === activeScene
                              ? "w-4 bg-[#1B9EB2]"
                              : "w-1.5 bg-muted-foreground/40 hover:bg-[#1B9EB2]/60"
                            }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        selectScene((prev) => (prev + 1) % HERO_SCENES.length)
                      }
                      aria-label="Next adventure"
                      className="p-0.5 text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Quick-Planner Search Bar with clean breathing gap */}
          <Motion.form
            onSubmit={handleQuickPlanSubmit}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.25 }}
            className="relative z-40 mt-7 lg:mt-4 max-w-5xl mx-auto rounded-3xl md:rounded-full border border-border/80 bg-card shadow-[0_20px_50px_-14px_rgba(15,23,42,0.16)] dark:shadow-[0_22px_50px_-12px_rgba(0,0,0,0.65)] p-2.5 sm:px-4 sm:py-2.5"
          >
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-0 md:divide-x divide-border/70">
              {/* Destination Search */}
              <div
                ref={searchWrapRef}
                className="relative flex-[1.6] md:pr-4 flex items-center gap-3 px-2 py-1"
              >
                <div className="h-10 w-10 rounded-full bg-[#1B9EB2]/10 text-[#1B9EB2] flex items-center justify-center shrink-0">
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="hero-destination-input"
                    className="block font-display text-xs font-bold text-foreground"
                  >
                    Where to?
                  </label>
                  <input
                    id="hero-destination-input"
                    type="text"
                    value={query}
                    onFocus={() => {
                      if (suggestions.length > 0) setShowDropdown(true);
                    }}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setSelectedLoc(null);
                    }}
                    placeholder="Search destinations..."
                    className="w-full bg-transparent text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                </div>

                {showDropdown && suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-50 mt-3 rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl max-h-60 overflow-y-auto">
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
                        className="w-full text-left px-4 py-2.5 text-xs hover:bg-accent flex items-start gap-2.5 border-b last:border-b-0"
                      >
                        <MapPin className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="font-semibold truncate">
                            {item.name}
                          </div>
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

              {/* Duration */}
              <div className="flex-[0.8] md:px-4 flex items-center gap-3 px-2 py-1">
                <div className="h-10 w-10 rounded-full bg-[#1B9EB2]/10 text-[#1B9EB2] flex items-center justify-center shrink-0">
                  <CalendarDays className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="hero-days-input"
                    className="block font-display text-xs font-bold text-foreground"
                  >
                    Trip days
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      id="hero-days-input"
                      type="number"
                      min={1}
                      max={10}
                      value={days}
                      onChange={(e) => setDays(Number(e.target.value) || 1)}
                      className="w-11 bg-transparent font-mono text-xs sm:text-sm font-medium text-foreground focus:outline-none"
                    />
                    <span className="text-xs text-muted-foreground">days</span>
                  </div>
                </div>
              </div>

              {/* Budget Tier */}
              <div className="flex-1 md:px-4 flex items-center gap-3 px-2 py-1">
                <div className="h-10 w-10 rounded-full bg-[#1B9EB2]/10 text-[#1B9EB2] flex items-center justify-center shrink-0">
                  <Wallet className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="hero-budget-select"
                    className="block font-display text-xs font-bold text-foreground"
                  >
                    Budget tier
                  </label>
                  <select
                    id="hero-budget-select"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full bg-transparent text-xs sm:text-sm text-foreground focus:outline-none cursor-pointer"
                  >
                    <option value="Cheap" className="bg-popover text-popover-foreground">
                      Cheap
                    </option>
                    <option
                      value="Moderate"
                      className="bg-popover text-popover-foreground"
                    >
                      Moderate
                    </option>
                    <option
                      value="Luxury"
                      className="bg-popover text-popover-foreground"
                    >
                      Luxury
                    </option>
                  </select>
                </div>
              </div>

              {/* Submit Search */}
              <div className="md:pl-3 shrink-0">
                <button
                  type="submit"
                  aria-label="Search and plan trip"
                  className="w-full md:w-12 h-11 md:h-12 rounded-2xl md:rounded-full bg-[#1B9EB2] hover:bg-[#158394] text-white shadow-md shadow-[#1B9EB2]/25 flex items-center justify-center gap-2 transition-colors"
                >
                  <Search className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="md:hidden font-semibold text-sm">
                    Plan Trip
                  </span>
                </button>
              </div>
            </div>
          </Motion.form>

          {/* Bottom Deck: Left Feature Banner + Highlights | Right Featured Destinations Carousel */}
          <div className="relative z-10 mt-7 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Stack */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-3.5">
              {/* Featured Curated Planner Card */}
              <div className="relative rounded-2xl overflow-hidden bg-zinc-950 text-white shadow-lg flex-1 min-h-[164px] p-5 flex flex-col justify-between">
                <img
                  src="/wonchi2.webp"
                  alt="Wonchi Eco Lodge shoreline"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover object-center contrast-[1.04] saturate-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/20 pointer-events-none" />

                <div className="relative z-10">
                  <span className="inline-block rounded-full bg-[#1B9EB2] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white shadow-sm">
                    Curated Plans
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold leading-snug max-w-[250px] drop-shadow-sm">
                    Instant routes tailored around your pace
                  </h3>
                </div>

                <div className="relative z-10 mt-3">
                  <Link
                    to="/create-trip"
                    className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-white/95 text-[#1B9EB2] font-semibold text-xs px-4 py-2 shadow-md transition-colors"
                  >
                    <span>Create a Trip</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Crisp 3-Metric Highlights Card */}
              <div className="rounded-2xl bg-card border border-border/80 p-3 shadow-sm grid grid-cols-3 gap-2">
                {HERO_FEATURE_HIGHLIGHTS.map((highlight) => {
                  const Icon = highlight.icon;
                  return (
                    <div
                      key={highlight.title}
                      className="flex items-center gap-2 min-w-0"
                    >
                      <span className="h-8 w-8 rounded-full bg-[#1B9EB2]/10 text-[#1B9EB2] flex items-center justify-center shrink-0">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-[11px] font-bold text-foreground truncate">
                          {highlight.title}
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate">
                          {highlight.sub}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Featured Destinations Carousel */}
            <div className="lg:col-span-8 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-base sm:text-lg font-bold text-foreground">
                  Featured destinations
                </h2>
                <a
                  href="#explore"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B9EB2] hover:text-[#158394] transition-colors"
                >
                  <span>View all</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setCarouselIndex(
                      (prev) =>
                        (prev - 1 + featuredDestinations.length) %
                        featuredDestinations.length
                    )
                  }
                  aria-label="Previous destinations"
                  className="hidden sm:flex absolute -left-3.5 top-1/2 -translate-y-1/2 z-20 h-8 w-8 rounded-full bg-card border border-border shadow-md items-center justify-center text-[#1B9EB2] hover:bg-[#1B9EB2] hover:text-white transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {visibleDestinations.map((item) => (
                    <FeaturedDestinationCard
                      key={item.label}
                      item={item}
                      onSelect={handleSelectPopular}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setCarouselIndex(
                      (prev) => (prev + 1) % featuredDestinations.length
                    )
                  }
                  aria-label="Next destinations"
                  className="hidden sm:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-20 h-8 w-8 rounded-full bg-card border border-border shadow-md items-center justify-center text-[#1B9EB2] hover:bg-[#1B9EB2] hover:text-white transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Compact mobile carousel controls */}
              <div className="mt-3 flex sm:hidden items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCarouselIndex(
                      (prev) =>
                        (prev - 1 + featuredDestinations.length) %
                        featuredDestinations.length
                    )
                  }
                  aria-label="Previous destinations"
                  className="h-8 w-8 rounded-full bg-card border border-border flex items-center justify-center text-[#1B9EB2]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCarouselIndex(
                      (prev) => (prev + 1) % featuredDestinations.length
                    )
                  }
                  aria-label="Next destinations"
                  className="h-8 w-8 rounded-full bg-card border border-border flex items-center justify-center text-[#1B9EB2]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Dialog
        open={Boolean(videoScene)}
        onOpenChange={(open) => {
          if (!open) setVideoScene(null);
        }}
      >
        <DialogContent className="max-w-3xl p-0 overflow-hidden bg-card border-border/80 rounded-2xl">
          {videoScene && (
            <>
              <DialogHeader className="px-5 pt-4 pb-3 border-b border-border/70 pr-12 text-left">
                <span className="inline-flex w-fit items-center rounded-full bg-[#1B9EB2]/10 text-[#1B9EB2] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider">
                  {videoScene.tag}
                </span>
                <DialogTitle className="mt-1.5 font-display text-lg font-bold text-foreground">
                  {videoScene.title} — {videoScene.location}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Destination highlights for your next adventure
                </DialogDescription>
              </DialogHeader>

              <div className="relative aspect-video w-full bg-zinc-950">
                {!videoLoaded && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/80 pointer-events-none">
                    <Loader2 className="h-7 w-7 animate-spin text-[#1B9EB2]" />
                    <span className="font-mono text-xs text-white/75">
                      Loading {videoScene.title} preview...
                    </span>
                  </div>
                )}
                <iframe
                  key={videoScene.youtubeId}
                  src={`https://www.youtube.com/embed/${videoScene.youtubeId}?autoplay=1&mute=1&playsinline=1&rel=0`}
                  title={`${videoScene.title} travel video`}
                  onLoad={() => setVideoLoaded(true)}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="relative z-10 h-full w-full border-0"
                />
              </div>

              <div className="px-5 py-3 bg-muted/40 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`https://www.youtube.com/watch?v=${videoScene.youtubeId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B9EB2] hover:text-[#158394] transition-colors"
                >
                  <span>Watch directly on YouTube</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <Button
                  type="button"
                  onClick={() => {
                    const target = videoScene;
                    setVideoScene(null);
                    handleSelectPopular({
                      label: target.location,
                      coords: target.coords || null,
                      days: target.days || 3,
                      budget: target.budget || "Moderate",
                    });
                  }}
                  className="rounded-full px-4 h-9 text-xs font-semibold brand-gradient-btn gap-1.5"
                >
                  <span>Plan {videoScene.title}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default HeroSection;
