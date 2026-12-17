import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Compass,
  LayoutDashboard,
  MapPin,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";

const FOOTER_QUICK_ROUTES = [
  {
    name: "Wonchi Crater Lake",
    label: "Wonchi Crater Lake, Ethiopia",
    days: 3,
    budget: "Moderate",
    coords: { lat: 8.789, lng: 37.897 },
  },
  {
    name: "Tokyo",
    label: "Tokyo, Japan",
    days: 5,
    budget: "Moderate",
    coords: { lat: 35.6762, lng: 139.6503 },
  },
  {
    name: "Santorini",
    label: "Santorini, Greece",
    days: 4,
    budget: "Luxury",
    coords: { lat: 36.3932, lng: 25.4615 },
  },
  {
    name: "Bali",
    label: "Bali, Indonesia",
    days: 5,
    budget: "Cheap",
    coords: { lat: -8.3405, lng: 115.092 },
  },
];

function SiteFooter({ compact = false }) {
  const { user, recordSearch } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateToSection = (sectionId) => {
    if (location.pathname === "/") {
      document
        .getElementById(sectionId)
        ?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    navigate("/");
    window.setTimeout(() => {
      document
        .getElementById(sectionId)
        ?.scrollIntoView({ behavior: "smooth" });
    }, 160);
  };

  const handleQuickRoute = (item) => {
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

  if (compact) {
    return (
      <footer className="mt-14 border-t border-border/80 pt-6 pb-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 bg-white border border-zinc-200/80 rounded-xl shadow-sm overflow-hidden flex items-center justify-center shrink-0">
              <img
                src="/planexalogo.jpeg"
                alt="PLANEXA"
                className="h-full w-full object-contain scale-[1.48]"
              />
            </div>
            <div className="text-xs">
              <span className="text-muted-foreground">
                © 2024{" "}
                <span className="font-display font-bold text-[#1B9EB2]">
                  PLANEXA
                </span>{" "}
                · Created by{" "}
                <a
                  href="https://bikila-keneni.vercel.app/"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#1B9EB2] hover:underline"
                >
                  Dev. Bikila Keneni
                </a>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 font-medium">
            <Link
              to="/"
              className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
            >
              Home
            </Link>
            <Link
              to="/create-trip"
              className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
            >
              Create Trip
            </Link>
            {user && (
              <>
                <Link
                  to="/dashboard"
                  className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  to="/my-trips"
                  className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                >
                  My Trips
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 rounded-full border border-[#1B9EB2]/30 px-3 py-1 text-[#1B9EB2] hover:bg-[#1B9EB2] hover:text-white transition-colors"
            >
              <span>Top</span>
              <ArrowUp className="h-3 w-3" />
            </button>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="relative border-t border-border/80 bg-card/70 dark:bg-zinc-950/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-7 pb-5 sm:pt-12 sm:pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-9 lg:gap-8">
          {/* Brand Summary */}
          <div className="lg:col-span-4 space-y-3 sm:space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="h-9 w-9 sm:h-10 sm:w-10 bg-white border border-zinc-200/80 rounded-xl shadow-sm overflow-hidden flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <img
                  src="/planexalogo.jpeg"
                  alt="PLANEXA"
                  className="h-full w-full object-contain scale-[1.48]"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-base sm:text-lg font-bold tracking-[0.04em] text-[#1B9EB2]">
                    PLANEXA
                  </span>
                  <span className="rounded-full bg-[#1B9EB2]/10 border border-[#1B9EB2]/20 px-2 py-0.5 font-sans text-[9.5px] sm:text-[10px] font-semibold tracking-wide text-[#1B9EB2]">
                    Trip Planner
                  </span>
                </div>
                <p className="font-editorial text-[10.5px] sm:text-[11.5px] font-medium tracking-[0.05em] text-muted-foreground mt-0.5">
                  Curated Journeys
                </p>
              </div>
            </Link>

            <p className="hidden sm:block text-sm text-muted-foreground max-w-sm leading-relaxed">
              From instant Google place autocomplete to tailored stays and
              day-by-day mapped stops, crafted for stress-free trip planning.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <Link
                to="/create-trip"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1B9EB2] hover:bg-[#158394] text-white px-3.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold shadow-sm transition-colors"
              >
                <span>Start a Trip</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              {user ? (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#1B9EB2]/35 bg-background px-3.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-[#1B9EB2] hover:border-[#1B9EB2] transition-colors"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>Open Dashboard</span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#1B9EB2]/35 bg-background px-3.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-[#1B9EB2] hover:border-[#1B9EB2] transition-colors"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Sign In</span>
                </Link>
              )}
            </div>
          </div>

          {/* Explore & Workspace Side-by-Side on Mobile */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-6 sm:gap-8">
            <div className="space-y-2 sm:space-y-3">
              <h3 className="font-display text-[11px] sm:text-xs font-bold uppercase tracking-wider text-foreground">
                Explore
              </h3>
              <ul className="space-y-1.5 sm:space-y-2.5 text-xs sm:text-sm">
                <li>
                  <button
                    type="button"
                    onClick={scrollToTop}
                    className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                  >
                    Overview
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToSection("spotlight")}
                    className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                  >
                    Wonchi Spotlight
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToSection("how-it-works")}
                    className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                  >
                    How It Works
                  </button>
                </li>
                <li className="hidden sm:block">
                  <button
                    type="button"
                    onClick={() => navigateToSection("explore")}
                    className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                  >
                    Featured Spots
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2 sm:space-y-3">
              <h3 className="font-display text-[11px] sm:text-xs font-bold uppercase tracking-wider text-foreground">
                Workspace
              </h3>
              <ul className="space-y-1.5 sm:space-y-2.5 text-xs sm:text-sm">
                <li>
                  <Link
                    to="/create-trip"
                    className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                  >
                    Create Trip
                  </Link>
                </li>
                <li>
                  {user ? (
                    <Link
                      to="/dashboard"
                      className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                    >
                      Dashboard
                    </Link>
                  ) : (
                    <Link
                      to="/login"
                      state={{ from: "/dashboard" }}
                      className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                    >
                      Dashboard
                    </Link>
                  )}
                </li>
                <li>
                  {user ? (
                    <Link
                      to="/my-trips"
                      className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                    >
                      Saved Trips
                    </Link>
                  ) : (
                    <Link
                      to="/login"
                      state={{ from: "/my-trips" }}
                      className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                    >
                      Saved Trips
                    </Link>
                  )}
                </li>
                <li className="hidden sm:block">
                  {user ? (
                    <Link
                      to="/dashboard"
                      className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                    >
                      Search History
                    </Link>
                  ) : (
                    <Link
                      to="/login"
                      state={{ from: "/dashboard" }}
                      className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                    >
                      Search History
                    </Link>
                  )}
                </li>
              </ul>
            </div>
          </div>

          {/* Quick-Launch Popular Routes */}
          <div className="lg:col-span-4 space-y-2.5 sm:space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-[11px] sm:text-xs font-bold uppercase tracking-wider text-foreground">
                Quick Launch
              </h3>
              <span className="font-mono text-[10px] font-medium text-[#1B9EB2]">
                Instant prefill
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
              {FOOTER_QUICK_ROUTES.map((item, idx) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleQuickRoute(item)}
                  className={`group rounded-xl border border-border/80 bg-background/85 hover:border-[#1B9EB2]/60 hover:bg-[#1B9EB2]/5 px-2.5 sm:px-3 py-2 sm:py-2.5 items-center justify-between gap-1.5 sm:gap-2 text-left transition-colors ${
                    idx >= 2 ? "hidden sm:flex" : "flex"
                  }`}
                >
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                    <span className="h-6 w-6 sm:h-7 sm:w-7 rounded-lg bg-[#1B9EB2]/10 text-[#1B9EB2] flex items-center justify-center shrink-0">
                      <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-[11px] sm:text-xs font-semibold text-foreground truncate group-hover:text-[#1B9EB2] transition-colors">
                        {item.name}
                      </p>
                      <p className="font-mono text-[9.5px] sm:text-[10px] text-muted-foreground truncate">
                        {item.days}d · {item.budget}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-muted-foreground group-hover:text-[#1B9EB2] shrink-0 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-6 pt-4 sm:mt-10 sm:pt-6 border-t border-border/70 flex items-center justify-center text-[11px] sm:text-xs text-muted-foreground">
          <p className="text-center">
            © 2024 PLANEXA · Created by{" "}
            <a
              href="https://bikila-keneni.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#1B9EB2] hover:underline"
            >
              Dev. Bikila Keneni
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
