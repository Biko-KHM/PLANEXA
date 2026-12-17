import React, { useEffect, useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { ArrowRight, Compass, Menu, Monitor, Moon, Sun, X } from "lucide-react";
import { useAuth } from "@/context/auth-context";

const THEME_OPTIONS = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor },
];

function ThemeSwitcherPill({ theme, setTheme }) {
  const [expanded, setExpanded] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!expanded) return;
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setExpanded(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setExpanded(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [expanded]);

  const activeOption =
    THEME_OPTIONS.find((opt) => opt.id === theme) || THEME_OPTIONS[0];
  const ActiveIcon = activeOption.icon;

  return (
    <div ref={wrapperRef} className="inline-flex items-center">
      {!expanded ? (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          title={`Theme: ${activeOption.label} (click to switch)`}
          aria-label={`Theme selector, current: ${activeOption.label}`}
          aria-expanded={false}
          className="h-9 w-9 rounded-full border border-border/80 bg-muted/60 hover:bg-background text-[#0C5C75] shadow-sm flex items-center justify-center transition-all hover:border-[#0C5C75]/40 active:scale-95"
        >
          <ActiveIcon className="h-4 w-4" />
        </button>
      ) : (
        <div
          role="group"
          aria-label="Theme selector"
          className="inline-flex items-center rounded-full border border-[#0C5C75]/30 bg-muted/70 p-1 gap-0.5 shadow-sm"
        >
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isActive = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setTheme(opt.id);
                  setExpanded(false);
                }}
                title={`${opt.label} theme`}
                aria-label={`${opt.label} theme`}
                className={`h-7 w-7 rounded-full flex items-center justify-center transition-all ${isActive
                  ? "bg-background text-[#0C5C75] shadow-sm"
                  : "text-muted-foreground hover:text-[#0C5C75]"
                  }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Header() {
  const { theme, setTheme } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const mobileMenuRef = useRef();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    };
    if (mobileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [mobileMenuOpen]);

  const scrollToSection = (sectionId) => {
    setMobileMenuOpen(false);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
      return;
    }
    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 border-b ${scrolled
        ? "bg-background/90 backdrop-blur-xl border-border shadow-sm"
        : "bg-background/95 backdrop-blur-md border-border/50"
        }`}
    >
      <div className="max-w-7xl mx-auto h-14 sm:h-16 px-3 sm:px-6 lg:px-10 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Compact Square Frame with planexalogo.jpeg */}
        <Link
          to="/"
          className="flex items-center gap-2 sm:gap-2.5 group select-none min-w-0 shrink"
        >
          <div className="h-8 w-8 sm:h-11 sm:w-11 rounded-lg sm:rounded-xl bg-white border border-zinc-200/90 dark:border-zinc-700/60 shadow-sm overflow-hidden flex items-center justify-center shrink-0">
            <img
              src="/planexalogo.jpeg"
              alt="PLANEXA"
              className="h-full w-full object-contain scale-[1.48] group-hover:scale-[1.58] transition-transform duration-300"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-display text-sm sm:text-lg font-bold tracking-[0.04em] text-foreground group-hover:text-[#1B9EB2] transition-colors leading-none truncate">
              PLANEXA
            </span>
            <span className="font-editorial text-[9.5px] sm:text-[11px] font-medium tracking-[0.06em] text-foreground/70 dark:text-zinc-400 leading-none mt-0.5 sm:mt-1 truncate">
              AI Travel Planner
            </span>
          </div>
        </Link>

        {/* Center: Modern Pill Navigation */}
        <nav className="hidden md:flex items-center gap-1 rounded-full border border-border/80 bg-muted/60 p-1">
          <button
            type="button"
            onClick={() => scrollToSection("spotlight")}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#1B9EB2] hover:bg-background/90 transition-all"
          >
            Destinations
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("how-it-works")}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#1B9EB2] hover:bg-background/90 transition-all"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("explore")}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#1B9EB2] hover:bg-background/90 transition-all"
          >
            Explore
          </button>
          <Link
            to="/create-trip"
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${location.pathname === "/create-trip"
              ? "bg-[#1B9EB2] text-white shadow-sm"
              : "text-[#1B9EB2] bg-background shadow-sm hover:bg-[#1B9EB2]/10"
              }`}
          >
            <Compass
              className={`h-3.5 w-3.5 ${location.pathname === "/create-trip"
                ? "text-white"
                : "text-[#1B9EB2]"
                }`}
            />
            <span>Create Trip</span>
          </Link>
        </nav>

        {/* Right: Sign In + Expandable Theme Button After It */}
        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              navigate("/login", { state: { from: location.pathname } })
            }
            className="group p-[1.5px] rounded-full bg-[#1B9EB2] shadow-sm hover:shadow-md hover:shadow-[#1B9EB2]/20 transition-all active:scale-95"
          >
            <span className="flex items-center gap-2 rounded-full bg-white text-[#1B9EB2] hover:bg-zinc-50 dark:bg-zinc-950 dark:text-[#1B9EB2] dark:hover:bg-zinc-900 px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors">
              <span className="h-5 w-5 rounded-full bg-zinc-100 dark:bg-white flex items-center justify-center shrink-0">
                <FcGoogle className="h-3.5 w-3.5" />
              </span>
              <span>Sign In</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#1B9EB2] group-hover:translate-x-0.5 transition-transform" />
            </span>
          </button>

          <ThemeSwitcherPill theme={theme} setTheme={setTheme} />
        </div>

        {/* Mobile Menu Toggle */}
        <div className="md:hidden flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() =>
              navigate("/login", { state: { from: location.pathname } })
            }
            className="p-[1.5px] rounded-full bg-[#1B9EB2] shadow-sm active:scale-95 transition-transform shrink-0"
          >
            <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white text-[#1B9EB2] dark:bg-zinc-950 dark:text-[#1B9EB2] px-2.5 py-1 text-[11px] font-semibold leading-none transition-colors">
              <span className="h-4 w-4 rounded-full bg-zinc-100 dark:bg-white flex items-center justify-center shrink-0">
                <FcGoogle className="h-3 w-3" />
              </span>
              <span>Sign In</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg border border-border text-[#1B9EB2] hover:bg-muted transition shrink-0"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 top-16 bg-black/40 backdrop-blur-sm z-30 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div
            className="absolute top-full left-0 w-full bg-background border-b border-border flex flex-col gap-2 px-4 py-4 z-40 shadow-xl md:hidden"
            ref={mobileMenuRef}
          >
            <button
              type="button"
              onClick={() => scrollToSection("spotlight")}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-[#1B9EB2] hover:bg-muted transition"
            >
              Destinations
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("how-it-works")}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-[#1B9EB2] hover:bg-muted transition"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("explore")}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-[#1B9EB2] hover:bg-muted transition"
            >
              Explore
            </button>
            <Link
              to="/create-trip"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full px-3 py-2 rounded-xl text-sm font-semibold text-[#1B9EB2] hover:bg-muted transition"
            >
              Create Trip
            </Link>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/login", { state: { from: location.pathname } });
              }}
              className="w-full mt-1 p-[1.5px] rounded-full bg-[#1B9EB2] shadow-sm active:scale-[0.99] transition-transform"
            >
              <span className="w-full py-2 px-4 rounded-full bg-white text-[#1B9EB2] dark:bg-zinc-950 dark:text-[#1B9EB2] text-sm font-semibold flex items-center gap-2 justify-center transition-colors">
                <span className="h-5 w-5 rounded-full bg-zinc-100 dark:bg-white flex items-center justify-center shrink-0">
                  <FcGoogle className="h-4 w-4" />
                </span>
                <span>Sign In or Create Account</span>
              </span>
            </button>

            <div className="pt-2 border-t border-border flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Theme</span>
              <ThemeSwitcherPill theme={theme} setTheme={setTheme} />
            </div>
          </div>
        </>
      )}
    </header>
  );
}

export default Header;
