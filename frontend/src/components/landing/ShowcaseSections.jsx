import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AnimatePresence,
  motion as Motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Compass,
  Globe,
  LayoutDashboard,
  MapPin,
  Mountain,
  Star,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import SiteFooter from "@/components/custom/SiteFooter";
import { useAuth } from "@/context/auth-context";
import { getPlacePhotoUrl } from "@/service/GlobalApi";
import {
  CURATED_SHOWCASE,
  SAMPLE_ITINERARIES,
  WORKFLOW_STEPS,
} from "./LandingData";

const PROCESS_WAVE_PATH =
  "M 40 165 C 145 255, 255 245, 345 145 C 430 48, 520 22, 610 105 C 695 184, 830 290, 965 168";

const BUDGET_BADGE_MAP = {
  Cheap: "border-[#1B9EB2]/25 bg-[#1B9EB2]/10 text-[#1B9EB2]",
  Moderate: "border-[#1B9EB2]/25 bg-[#1B9EB2]/10 text-[#1B9EB2]",
  Luxury: "border-[#1B9EB2]/25 bg-[#1B9EB2]/10 text-[#1B9EB2]",
};

function ShowcaseCard({ item, index, onSelect }) {
  const [photo, setPhoto] = useState(item.fallbackImage);
  const cardRef = useRef(null);

  // Defer offscreen Wikipedia requests until the card approaches the viewport
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    let active = true;
    const loadRemotePhoto = () => {
      getPlacePhotoUrl(item.photoQuery || item.label, item.coords).then(
        (url) => {
          if (active && url && url !== "/placeholder.jpg") {
            setPhoto(url);
          }
        }
      );
    };

    if (typeof window.IntersectionObserver !== "function") {
      loadRemotePhoto();
      return () => {
        active = false;
      };
    }

    const observer = new window.IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          loadRemotePhoto();
        }
      },
      { rootMargin: "450px 0px" }
    );
    observer.observe(el);

    return () => {
      active = false;
      observer.disconnect();
    };
  }, [item]);

  // Continuous scroll-scrubbed entry & exit locked directly to card viewport travel
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start 98%", "end 2%"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 320,
    damping: 36,
    mass: 0.18,
    restDelta: 0.001,
  });

  const col = index % 3;
  const enterEnd = 0.24 + col * 0.04;
  const exitStart = 0.68 + col * 0.03;

  const opacity = useTransform(
    smoothProgress,
    [0, enterEnd, exitStart, 1],
    [0, 1, 1, 0]
  );
  const y = useTransform(
    smoothProgress,
    [0, enterEnd, exitStart, 1],
    [52, 0, 0, -44]
  );
  const scale = useTransform(
    smoothProgress,
    [0, enterEnd, exitStart, 1],
    [0.92, 1, 1, 0.92]
  );
  const xOffset = col === 0 ? -16 : col === 2 ? 16 : 0;
  const x = useTransform(
    smoothProgress,
    [0, enterEnd, exitStart, 1],
    [xOffset, 0, 0, xOffset * 0.85]
  );

  const coordLabel = item.coords
    ? `${Math.abs(item.coords.lat).toFixed(2)}°${item.coords.lat >= 0 ? "N" : "S"
    }, ${Math.abs(item.coords.lng).toFixed(2)}°${item.coords.lng >= 0 ? "E" : "W"
    }`
    : "";

  return (
    <div ref={cardRef} className="h-full">
      <Motion.button
        type="button"
        onClick={() => onSelect(item)}
        style={{ opacity, y, scale, x }}
        className="group relative flex flex-col w-full h-full rounded-3xl border border-border/80 bg-card p-2.5 text-left shadow-sm hover:shadow-xl hover:border-[#1B9EB2]/55 transition-[box-shadow,border-color] duration-300 focus:outline-none focus:ring-2 focus:ring-[#1B9EB2] will-change-transform"
      >
        {/* Framed Scenic Cover Window */}
        <div className="relative h-48 sm:h-52 w-full rounded-2xl overflow-hidden bg-zinc-900 shrink-0">
          <img
            src={photo}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.src = item.fallbackImage;
            }}
            alt={item.label}
            className="h-full w-full object-cover brightness-[0.97] contrast-[1.04] saturate-[1.06] group-hover:scale-105 transition-transform duration-500 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/35" />

          {/* Floating Location & Rating Pills */}
          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-zinc-950/65 backdrop-blur-md px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-white">
              <MapPin className="h-3 w-3 text-[#1B9EB2] shrink-0" />
              <span>{item.country || item.title}</span>
            </span>

            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-zinc-950/65 backdrop-blur-md px-2.5 py-1 font-mono text-[11px] font-semibold text-white">
              <Star className="h-3 w-3 text-[#1B9EB2] fill-[#1B9EB2] shrink-0" />
              <span>{item.rating}</span>
            </span>
          </div>

          {coordLabel && (
            <div className="absolute left-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-zinc-950/65 backdrop-blur-md px-2.5 py-1 font-mono text-[10px] text-zinc-200">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1B9EB2]" />
              <span>{coordLabel}</span>
            </div>
          )}
        </div>

        {/* Structured Destination Details Deck */}
        <div className="flex flex-1 flex-col justify-between px-2 pt-3.5 pb-1.5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display font-bold text-lg tracking-tight text-foreground group-hover:text-[#1B9EB2] transition-colors">
                {item.title}
              </h3>
              <span className="h-8 w-8 rounded-full border border-border bg-background/80 flex items-center justify-center shrink-0 text-[#1B9EB2] group-hover:bg-[#1B9EB2] group-hover:text-white group-hover:border-transparent group-hover:-translate-y-0.5 transition-all duration-200">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 mt-1">
              {item.subtitle}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-foreground">
              <CalendarDays className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0" />
              <span>{item.days} Days</span>
            </span>

            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${BUDGET_BADGE_MAP[item.budget] || BUDGET_BADGE_MAP.Moderate
                }`}
            >
              <Wallet className="h-3 w-3 shrink-0" />
              <span>{item.budget}</span>
            </span>
          </div>
        </div>
      </Motion.button>
    </div>
  );
}

function NeomorphicStepBadge({ number, active }) {
  return (
    <div
      className={`relative h-11 w-11 rounded-2xl p-1.5 flex items-center justify-center select-none transition-all duration-300 bg-[#f3f5f8] dark:bg-[#191b22] border ${active
          ? "border-[#1B9EB2]/55 scale-105 shadow-[-6px_-6px_12px_rgba(255,255,255,0.95),6px_6px_14px_rgba(27,158,178,0.2)] dark:shadow-[-4px_-4px_10px_rgba(255,255,255,0.05),6px_6px_14px_rgba(0,0,0,0.85)]"
          : "border-white/80 dark:border-white/[0.07] shadow-[-5px_-5px_10px_rgba(255,255,255,0.95),5px_5px_12px_rgba(15,23,42,0.12)] dark:shadow-[-4px_-4px_10px_rgba(255,255,255,0.045),6px_6px_14px_rgba(0,0,0,0.72)]"
        }`}
      aria-hidden="true"
    >
      <div className="h-full w-full rounded-xl flex items-center justify-center bg-[#ebeff4] dark:bg-[#13151b] shadow-[inset_2px_2px_4px_rgba(15,23,42,0.09),inset_-2px_-2px_4px_rgba(255,255,255,0.92)] dark:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.75),inset_-1px_-1px_3px_rgba(255,255,255,0.05)]">
        <span
          className={`font-display text-base font-extrabold leading-none transition-colors ${active
              ? "text-[#1B9EB2]"
              : "text-zinc-700 dark:text-zinc-200 [text-shadow:0_1px_0_rgba(255,255,255,0.85)] dark:[text-shadow:0_1px_2px_rgba(0,0,0,0.85)]"
            }`}
        >
          {number}
        </span>
      </div>
      <AnimatePresence>
        {active && (
          <Motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 24 }}
            className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#1B9EB2] border-2 border-background shadow-[0_0_8px_rgba(27,158,178,0.65)]"
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function HexagonNode({ icon, active, onClick, label }) {
  const IconComp = icon;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="group relative flex items-center justify-center h-14 w-14 focus:outline-none transition-transform duration-200 hover:-translate-y-1 active:scale-95"
    >
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full drop-shadow-md"
        aria-hidden="true"
      >
        <polygon
          points="50,3 93,26.5 93,73.5 50,97 7,73.5 7,26.5"
          fill={active ? "#1B9EB2" : "hsl(var(--card))"}
          stroke={active ? "#1B9EB2" : "hsl(var(--border))"}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </svg>
      <IconComp
        className={`relative z-10 h-5 w-5 transition-colors duration-200 ${active ? "text-white" : "text-[#1B9EB2] group-hover:text-[#158394]"
          }`}
      />
    </button>
  );
}

function ShowcaseSections() {
  const { user, recordSearch } = useAuth();
  const navigate = useNavigate();

  const [sampleBudget, setSampleBudget] = useState("Moderate");
  const [arrivedStep, setArrivedStep] = useState(0);
  const [hoveredStep, setHoveredStep] = useState(null);

  // Wonchi spotlight scroll parallax
  const wonchiRef = useRef(null);
  const { scrollYProgress: wonchiProgress } = useScroll({
    target: wonchiRef,
    offset: ["start end", "end start"],
  });
  const wonchiImageY = useTransform(wonchiProgress, [0, 1], [-24, 24]);
  const wonchiImageScale = useTransform(wonchiProgress, [0, 1], [1.06, 1]);
  const wonchiInsetY = useTransform(wonchiProgress, [0, 1], [18, -18]);

  // Process SVG curve scroll drawing + synced zero-reflow GPU plane
  const workflowRef = useRef(null);
  const waveBoxRef = useRef(null);
  const trackPathRef = useRef(null);
  const tipPlaneRef = useRef(null);
  const waveMetricsRef = useRef({ totalLen: 0, width: 0, height: 0 });

  const { scrollYProgress: workflowProgress } = useScroll({
    target: workflowRef,
    offset: ["start 82%", "center 40%"],
  });
  const smoothWaveProgress = useSpring(workflowProgress, {
    stiffness: 180,
    damping: 32,
    mass: 0.35,
    restDelta: 0.0005,
  });

  const updatePlaneOnWave = useCallback((progress) => {
    const pathEl = trackPathRef.current;
    const planeEl = tipPlaneRef.current;
    if (!pathEl || !planeEl) return;

    const clamped = Math.max(0, Math.min(1, progress));
    const { totalLen, width, height } = waveMetricsRef.current;
    if (!totalLen || !width || !height) {
      const fallbackArrived =
        clamped >= 0.82 ? 3 : clamped >= 0.5 ? 2 : clamped >= 0.18 ? 1 : 0;
      setArrivedStep((prev) =>
        prev === fallbackArrived ? prev : fallbackArrived
      );
      return;
    }

    const currentLen = totalLen * clamped;
    const pt = pathEl.getPointAtLength(currentLen);
    const p1 = pathEl.getPointAtLength(Math.max(0, currentLen - 3));
    const p2 = pathEl.getPointAtLength(Math.min(totalLen, currentLen + 3));

    const scaleX = width / 1000;
    const scaleY = height / 280;
    const dx = (p2.x - p1.x) * scaleX;
    const dy = (p2.y - p1.y) * scaleY;
    const tangentDeg = Math.atan2(dy, dx) * (180 / Math.PI);

    const xPx = pt.x * scaleX;
    const yPx = pt.y * scaleY;
    // GPU-composited transform avoids CSS left/top reflow during rapid scrolling
    planeEl.style.transform = `translate3d(${xPx}px, ${yPx}px, 0) translate(-50%, -50%) rotate(${tangentDeg + 28
      }deg)`;

    const nextArrived =
      pt.x >= 800 ? 3 : pt.x >= 466 ? 2 : pt.x >= 188 ? 1 : 0;
    setArrivedStep((prev) => (prev === nextArrived ? prev : nextArrived));
  }, []);

  useMotionValueEvent(smoothWaveProgress, "change", (latest) => {
    updatePlaneOnWave(latest);
  });

  useEffect(() => {
    const boxEl = waveBoxRef.current;
    const pathEl = trackPathRef.current;
    if (!boxEl || !pathEl) return;

    const measure = () => {
      const rect = boxEl.getBoundingClientRect();
      waveMetricsRef.current = {
        totalLen: pathEl.getTotalLength(),
        width: rect.width,
        height: rect.height,
      };
      updatePlaneOnWave(smoothWaveProgress.get());
    };

    measure();
    if (typeof window.ResizeObserver === "function") {
      const ro = new window.ResizeObserver(measure);
      ro.observe(boxEl);
      return () => ro.disconnect();
    }

    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [smoothWaveProgress, updatePlaneOnWave]);

  const handlePickShowcase = (item) => {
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

  const activeSample = SAMPLE_ITINERARIES[sampleBudget];
  const stepOne = WORKFLOW_STEPS[0];
  const stepTwo = WORKFLOW_STEPS[1];
  const stepThree = WORKFLOW_STEPS[2];

  return (
    <>
      {/* SECTION 2: Featured Portrait Spotlight using Wenchi Lake.jpg + wonchi2.png */}
      <section
        id="spotlight"
        ref={wonchiRef}
        className="relative scroll-mt-16 bg-gradient-to-b from-muted/40 via-background to-background dark:from-zinc-900/35 dark:via-background dark:to-background"
      >
        <div className="pt-12 sm:pt-14 pb-20 sm:pb-24 px-5 sm:px-8 lg:px-12 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Portrait Frame for Wenchi Lake.jpg + Floating 3:2 wonchi2.png Inset */}
            <Motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-5 flex justify-center pb-8 sm:pb-6"
            >
              <div className="relative w-full max-w-md">
                <div className="relative w-full aspect-[3/4] rounded-3xl overflow-hidden border border-border shadow-2xl bg-card">
                  <Motion.img
                    src="/Wenchi%20Lake.webp"
                    alt="Wonchi Crater Lake, Ethiopia"
                    loading="lazy"
                    decoding="async"
                    style={{ y: wonchiImageY, scale: wonchiImageScale }}
                    className="h-full w-full object-cover object-center brightness-[0.98] contrast-[1.04] saturate-[1.06]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/15 to-transparent" />

                  <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-zinc-950/75 backdrop-blur-md px-3 py-1.5 font-mono text-[11px] font-medium text-white">
                    <Mountain className="h-3.5 w-3.5 text-[#1B9EB2]" />
                    <span>2,800m Crater Highland</span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-32 sm:right-40 rounded-2xl border border-white/15 bg-zinc-950/80 backdrop-blur-md p-3.5 text-white">
                    <p className="font-display font-bold text-sm sm:text-base leading-tight">
                      Wonchi Crater Lake
                    </p>
                    <p className="font-mono text-[11px] text-zinc-300 flex items-center gap-1 mt-1">
                      <MapPin className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0" />
                      <span className="truncate">8.7890 N, 37.8970 E</span>
                    </p>
                  </div>
                </div>

                <Motion.div
                  style={{ y: wonchiInsetY }}
                  className="absolute -bottom-6 -right-2 sm:-right-6 w-48 sm:w-60 aspect-[3/2] rounded-2xl overflow-hidden border-2 border-background shadow-2xl bg-card z-20"
                >
                  <img
                    src="/wonchi2.webp"
                    alt="Wonchi Eco Lodge Shoreline"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-2.5 text-white flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold truncate">
                      Wonchi Eco Lodge
                    </span>
                    <span className="rounded-full brand-gradient px-2.5 py-0.5 font-mono text-[10px] font-medium text-white shrink-0">
                      3 Days
                    </span>
                  </div>
                </Motion.div>
              </div>
            </Motion.div>

            {/* Editorial Copy + Quick Action */}
            <Motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#1B9EB2]/30 bg-[#1B9EB2]/10 px-3.5 py-1.5 text-xs font-semibold text-[#1B9EB2]">
                <Compass className="h-3.5 w-3.5 text-[#1B9EB2]" />
                <span>Spotlight Destination</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                Hidden volcanic lakes, island trails, and{" "}
                <span className="text-[#1B9EB2]">highland lodges</span> mapped
                instantly.
              </h2>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
                Whether you are exploring Wonchi Crater Lake outside Addis Ababa
                or planning an international coastal escape, Planexa pairs seamless
                Google place autocomplete with intelligent, curated stays and
                balanced daily itineraries.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="rounded-2xl border border-border bg-card p-4">
                  <p className="text-xs text-muted-foreground">Instant Discovery</p>
                  <p className="text-lg font-bold mt-1 text-[#1B9EB2]">
                    Place Autocomplete
                  </p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-4">
                  <p className="text-xs text-muted-foreground">Smart Planning</p>
                  <p className="text-lg font-bold mt-1 text-[#1B9EB2]">
                    Intelligent &amp; Curated
                  </p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-4">
                  <p className="text-xs text-muted-foreground">Account Sync</p>
                  <p className="text-lg font-bold mt-1 text-[#1B9EB2]">
                    Per-Email History
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  onClick={() =>
                    handlePickShowcase({
                      label: "Wonchi Crater Lake, Ethiopia",
                      coords: { lat: 8.789, lng: 37.897 },
                      days: 3,
                      budget: "Moderate",
                    })
                  }
                  className="rounded-full px-7 py-6 text-sm sm:text-base font-semibold brand-gradient-btn gap-2"
                >
                  <span>Plan a Trip to Wonchi</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Curved Process Flow + Scroll-Tip Plane + Interactive Preview */}
      <section
        id="how-it-works"
        ref={workflowRef}
        className="relative scroll-mt-16 py-20 sm:py-24 px-5 sm:px-8 lg:px-12 max-w-7xl mx-auto"
      >
        <Motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto space-y-3 mb-14 sm:mb-16"
        >
          <div className="inline-flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            <span className="h-px w-8 bg-border" />
            <span className="brand-text-gradient">How It Works</span>
            <span className="h-px w-8 bg-border" />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            From a destination idea to a{" "}
            <span className="brand-text-gradient">mapped itinerary</span> in
            seconds.
          </h2>
        </Motion.div>

        {/* Desktop Curved Wave Process Diagram */}
        <div className="hidden lg:block relative max-w-6xl mx-auto mb-12 pb-14">
          {/* Exact SVG + Plane Coordinate Box */}
          <div ref={waveBoxRef} className="relative w-full h-[260px]">
            <svg
              viewBox="0 0 1000 280"
              fill="none"
              preserveAspectRatio="none"
              className="w-full h-full pointer-events-none select-none"
            >
              {/* Base Track (also queried via getPointAtLength) */}
              <path
                ref={trackPathRef}
                d={PROCESS_WAVE_PATH}
                stroke="currentColor"
                className="text-border"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Animated Scroll-Drawn #1B9EB2 Wave */}
              <Motion.path
                d={PROCESS_WAVE_PATH}
                stroke="#1B9EB2"
                strokeWidth="3.5"
                strokeLinecap="round"
                style={{ pathLength: smoothWaveProgress }}
              />
            </svg>

            {/* Plane Riding the Exact Tip of the Filling Line */}
            <div
              ref={tipPlaneRef}
              style={{
                transform:
                  "translate3d(40px, 153px, 0) translate(-50%, -50%) rotate(65deg)",
              }}
              className="absolute left-0 top-0 z-20 pointer-events-none select-none will-change-transform"
            >
              <img
                src="/plane3d.webp"
                alt="Scroll Route Plane"
                loading="lazy"
                decoding="async"
                className="w-20 h-20 xl:w-[88px] xl:h-[88px] object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.22)]"
              />
            </div>

            {/* Step 1 Hexagon Node (locked on Valley 1) */}
            <div className="absolute left-[19.8%] top-[80.8%] -translate-x-1/2 -translate-y-1/2 z-10">
              <HexagonNode
                icon={stepOne.icon}
                active={arrivedStep >= 1 || hoveredStep === 0}
                onClick={() => setHoveredStep(0)}
                label="Step 01 Place Autocomplete"
              />
            </div>

            {/* Step 2 Hexagon Node (locked on Crest) */}
            <div className="absolute left-[47.6%] top-[20.5%] -translate-x-1/2 -translate-y-1/2 z-10">
              <HexagonNode
                icon={stepTwo.icon}
                active={arrivedStep >= 2 || hoveredStep === 1}
                onClick={() => setHoveredStep(1)}
                label="Step 02 Intelligent Curated Plan"
              />
            </div>

            {/* Step 3 Hexagon Node (locked on Valley 2) */}
            <div className="absolute left-[81.0%] top-[79.2%] -translate-x-1/2 -translate-y-1/2 z-10">
              <HexagonNode
                icon={stepThree.icon}
                active={arrivedStep >= 3 || hoveredStep === 2}
                onClick={() => setHoveredStep(2)}
                label="Step 03 Personal Dashboard"
              />
            </div>
          </div>

          {/* Step 1 Copy (TOP above Valley 1, left) */}
          <Motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45 }}
            onMouseEnter={() => setHoveredStep(0)}
            onMouseLeave={() => setHoveredStep(null)}
            className="absolute left-[3%] -top-2 w-[275px] cursor-pointer"
          >
            <div className="relative pl-1">
              <div className="flex items-center justify-between gap-3 mb-1.5">
                <span className="font-mono text-[11px] font-medium uppercase tracking-widest brand-text-gradient">
                  STEP {stepOne.step}
                </span>
                <NeomorphicStepBadge
                  number={1}
                  active={arrivedStep >= 1 || hoveredStep === 0}
                />
              </div>
              <h3 className="font-bold text-lg mt-0.5">{stepOne.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed mt-1.5">
                {stepOne.description}
              </p>
            </div>
          </Motion.div>

          {/* Step 2 Copy (BOTTOM below Crest, center) */}
          <Motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            onMouseEnter={() => setHoveredStep(1)}
            onMouseLeave={() => setHoveredStep(null)}
            className="absolute left-[37.5%] top-[134px] w-[285px] cursor-pointer"
          >
            <div className="relative">
              <div className="flex items-center justify-between gap-3 mb-1.5">
                <span className="font-mono text-[11px] font-medium uppercase tracking-widest brand-text-gradient">
                  STEP {stepTwo.step}
                </span>
                <NeomorphicStepBadge
                  number={2}
                  active={arrivedStep >= 2 || hoveredStep === 1}
                />
              </div>
              <h3 className="font-bold text-lg mt-0.5">{stepTwo.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed mt-1.5">
                {stepTwo.description}
              </p>
            </div>
          </Motion.div>

          {/* Step 3 Copy (TOP above Valley 2, right -> Top / Bottom / Top rhythm) */}
          <Motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: 0.2 }}
            onMouseEnter={() => setHoveredStep(2)}
            onMouseLeave={() => setHoveredStep(null)}
            className="absolute right-[2.5%] -top-2 w-[275px] cursor-pointer"
          >
            <div className="relative">
              <div className="flex items-center justify-between gap-3 mb-1.5">
                <span className="font-mono text-[11px] font-medium uppercase tracking-widest brand-text-gradient">
                  STEP {stepThree.step}
                </span>
                <NeomorphicStepBadge
                  number={3}
                  active={arrivedStep >= 3 || hoveredStep === 2}
                />
              </div>
              <h3 className="font-bold text-lg mt-0.5">{stepThree.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed mt-1.5">
                {stepThree.description}
              </p>
            </div>
          </Motion.div>
        </div>

        {/* Mobile / Tablet Clean 3-Card Process Stack */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:hidden mb-12">
          {WORKFLOW_STEPS.map((item, idx) => {
            const isActive = arrivedStep >= idx + 1 || hoveredStep === idx;
            return (
              <Motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                onClick={() => setHoveredStep(idx)}
                className="relative rounded-2xl border border-border bg-card p-5 overflow-hidden cursor-pointer"
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <HexagonNode
                    icon={item.icon}
                    active={isActive}
                    onClick={() => setHoveredStep(idx)}
                    label={`Step ${item.step}`}
                  />
                  <NeomorphicStepBadge number={idx + 1} active={isActive} />
                </div>
                <span className="font-mono text-[11px] font-medium uppercase tracking-widest brand-text-gradient">
                  STEP {item.step}
                </span>
                <h3 className="font-bold text-base mt-1">{item.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed mt-1.5">
                  {item.description}
                </p>
              </Motion.div>
            );
          })}
        </div>

        {/* Interactive Preview Showcase (Full-Width 2-Column Split Card) */}
        <Motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="max-w-5xl mx-auto rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-8 shadow-xl"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-border pb-4 sm:pb-5 mb-4 sm:mb-6">
            <div>
              <p className="text-[11px] sm:text-xs font-semibold brand-text-gradient uppercase tracking-wider">
                Interactive Preview
              </p>
              <h3 className="font-bold text-lg sm:text-xl mt-0.5">
                Try a budget style
              </h3>
            </div>

            <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-full bg-muted p-1 border border-border/60">
              {["Cheap", "Moderate", "Luxury"].map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setSampleBudget(tier)}
                  className={`px-3 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold transition-all duration-200 ${sampleBudget === tier
                      ? "bg-[#1B9EB2] text-white shadow-sm"
                      : "text-[#1B9EB2] hover:bg-background/70"
                    }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <Motion.div
              key={sampleBudget}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start"
            >
              {/* Left: Destination & Hotel */}
              <div className="lg:col-span-5 space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                    <MapPin className="h-4 w-4 text-[#1B9EB2] shrink-0" />
                    <span className="font-bold text-sm sm:text-lg leading-snug">
                      {activeSample.destination}
                    </span>
                  </div>
                  <span className="text-[11px] sm:text-xs font-semibold rounded-full bg-[#1B9EB2]/10 text-[#1B9EB2] border border-[#1B9EB2]/25 px-2.5 sm:px-3 py-0.5 sm:py-1 shrink-0">
                    {sampleBudget}
                    <span className="hidden sm:inline"> Tier</span>
                  </span>
                </div>

                <div className="rounded-xl sm:rounded-2xl border border-border bg-muted/40 p-3 sm:p-4 flex items-center justify-between gap-2.5 sm:gap-3">
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-lg sm:rounded-xl bg-[#1B9EB2]/10 text-[#1B9EB2] flex items-center justify-center shrink-0">
                      <Building2 className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold leading-snug">
                        {activeSample.hotel}
                      </p>
                      <p className="font-mono text-[11px] sm:text-xs text-muted-foreground mt-0.5">
                        {activeSample.price}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] sm:text-xs font-medium shrink-0">
                    <Star className="h-3.5 w-3.5 text-[#1B9EB2] fill-[#1B9EB2]" />
                    {activeSample.rating}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5 sm:pt-1">
                  <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0" />
                    Includes Google Maps links &amp; pricing
                  </span>
                  <Button
                    size="sm"
                    onClick={() =>
                      navigate("/create-trip", {
                        state: {
                          prefillLocation: {
                            label: activeSample.destination,
                            value: null,
                          },
                          prefillBudget: sampleBudget,
                        },
                      })
                    }
                    className="w-full sm:w-auto rounded-full gap-1.5 brand-gradient-btn h-9 sm:h-9 text-xs"
                  >
                    <span>Customize This</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Right: Itinerary Stops */}
              <div className="lg:col-span-7 space-y-2 sm:space-y-3">
                {activeSample.stops.map((stop) => (
                  <div
                    key={stop.name}
                    className="rounded-xl sm:rounded-2xl border border-border/80 bg-background/60 p-3 sm:p-4 flex items-start gap-2.5 sm:gap-3.5 hover:border-[#1B9EB2]/40 transition-colors"
                  >
                    <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-[#1B9EB2]/10 text-[#1B9EB2] flex items-center justify-center shrink-0">
                      <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs sm:text-sm font-semibold leading-snug">
                          {stop.name}
                        </p>
                        <span className="font-mono text-[11px] sm:text-xs font-medium text-[#1B9EB2] shrink-0">
                          {stop.time}
                        </span>
                      </div>
                      <p className="hidden sm:block text-xs text-muted-foreground mt-1">
                        {stop.note}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Motion.div>
          </AnimatePresence>
        </Motion.div>
      </section>

      {/* SECTION 4: Scroll-Driven Curated Destination Showcase */}
      <section
        id="explore"
        className="relative scroll-mt-16 py-16 sm:py-20 px-5 sm:px-8 lg:px-12 max-w-7xl mx-auto overflow-x-clip"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest brand-text-gradient">
              Curated Ideas
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-2">
              Tap any destination to{" "}
              <span className="brand-text-gradient">generate</span> your
              itinerary.
            </h2>
          </div>
          <Link to="/create-trip">
            <Button
              variant="outline"
              className="rounded-full gap-2 border-[#1B9EB2]/35 text-[#1B9EB2] hover:border-[#1B9EB2] hover:text-[#1B9EB2]"
            >
              <Globe className="h-4 w-4 text-[#1B9EB2]" />
              <span>Search Custom Place</span>
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CURATED_SHOWCASE.map((item, idx) => (
            <ShowcaseCard
              key={item.label}
              item={item}
              index={idx}
              onSelect={handlePickShowcase}
            />
          ))}
        </div>
      </section>

      {/* SECTION 5: Editorial Split Lagoon CTA Card */}
      <section className="py-12 sm:py-16 px-5 sm:px-8 lg:px-10 bg-background">
        <Motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="max-w-7xl mx-auto rounded-[28px] lg:rounded-[36px] border border-border/80 bg-card shadow-[0_24px_60px_-22px_rgba(27,158,178,0.2)] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
        >
          {/* Left Editorial CTA Panel */}
          <div className="lg:col-span-7 p-7 sm:p-11 lg:p-14 flex flex-col justify-center space-y-5 bg-card">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#1B9EB2]/25 bg-[#1B9EB2]/10 px-3.5 py-1 text-xs font-semibold text-[#1B9EB2]">
              <Clock className="h-3.5 w-3.5 text-[#1B9EB2]" />
              <span>Ready in under 10 seconds</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.7rem] font-bold tracking-tight leading-[1.12] text-foreground">
              Your next adventure starts with a{" "}
              <span className="italic font-semibold text-[#1B9EB2]">
                single search.
              </span>
            </h2>

            <p className="text-muted-foreground max-w-xl text-sm sm:text-base leading-relaxed">
              Sign in with Google to track your destination searches, save
              tailored trips per account, and manage everything from your
              dashboard.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-[260px] sm:max-w-[480px] pt-1">
              <Link
                to="/create-trip"
                className="w-full h-10 inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1B9EB2] hover:bg-[#158394] text-white px-4 text-xs font-semibold whitespace-nowrap shadow-md shadow-[#1B9EB2]/20 transition-colors"
              >
                <span>Start Planning Free</span>
                <span className="h-6 w-6 rounded-full bg-white text-[#1B9EB2] flex items-center justify-center shrink-0">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>

              {user ? (
                <Link to="/dashboard" className="w-full">
                  <Button
                    variant="outline"
                    className="w-full h-10 rounded-full px-4 text-xs font-semibold whitespace-nowrap border-[#1B9EB2]/35 bg-background text-[#1B9EB2] hover:border-[#1B9EB2] hover:text-[#1B9EB2] gap-2"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0" />
                    <span>Go to Dashboard</span>
                  </Button>
                </Link>
              ) : (
                <Link to="/login" className="w-full">
                  <Button
                    variant="outline"
                    className="w-full h-10 rounded-full px-4 text-xs font-semibold whitespace-nowrap border-[#1B9EB2]/35 bg-background text-[#1B9EB2] hover:border-[#1B9EB2] hover:text-[#1B9EB2]"
                  >
                    Sign In With Email or Google
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Right Natural Lagoon Bay + Curved Seam */}
          <div className="lg:col-span-5 relative min-h-[250px] sm:min-h-[300px] lg:min-h-full overflow-hidden">
            <img
              src="/hero-island.webp"
              alt="Tropical Island Lagoon"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover brightness-[1.01] contrast-[1.04] saturate-[1.06]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />

            {/* Smooth curved left transition matching Hero organic aesthetic */}
            <svg
              viewBox="0 0 80 400"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="hidden lg:block absolute inset-y-0 -left-px h-full w-14 text-card fill-current z-10 pointer-events-none"
            >
              <path d="M0,0 L48,0 C12,110 68,210 18,325 C6,358 18,382 32,400 L0,400 Z" />
            </svg>

            {/* Floating mini frosted trip readiness badge */}
            <div className="absolute bottom-4 right-4 z-10 rounded-2xl border border-white/45 dark:border-white/15 bg-card/90 dark:bg-zinc-900/90 backdrop-blur-md px-3.5 py-2.5 shadow-xl flex items-center gap-2.5 max-w-[235px]">
              <span className="h-8 w-8 rounded-full bg-[#1B9EB2] text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-xs font-bold text-foreground truncate">
                  Curated Day-by-Day Plan
                </p>
                <p className="font-mono text-[10px] text-muted-foreground truncate">
                  Stays &amp; Map Stops Included
                </p>
              </div>
            </div>
          </div>
        </Motion.div>
      </section>

      <SiteFooter />
    </>
  );
}

export default ShowcaseSections;
