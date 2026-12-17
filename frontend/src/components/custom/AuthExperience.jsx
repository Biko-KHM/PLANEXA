import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Contact,
  Eye,
  EyeOff,
  History,
  LayoutDashboard,
  Loader2,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";

const AUTH_HIGHLIGHTS = [
  {
    icon: BookmarkCheck,
    title: "Saved Curated Plans",
    detail: "Itineraries & stays synced per account",
  },
  {
    icon: History,
    title: "Per-Email History",
    detail: "Revisit past searches in one click",
  },
  {
    icon: LayoutDashboard,
    title: "Travel Dashboard",
    detail: "Manage routes & open stops in Maps",
  },
];

function AuthInputField({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  rightSlot,
}) {
  return (
    <div className="group rounded-xl sm:rounded-2xl bg-muted/65 dark:bg-zinc-900/80 border border-border/60 focus-within:border-[#1B9EB2] focus-within:bg-background focus-within:ring-2 focus-within:ring-[#1B9EB2]/15 px-3.5 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between gap-3 transition-all">
      <div className="min-w-0 flex-1">
        <label
          htmlFor={id}
          className="block text-[11px] font-medium text-muted-foreground group-focus-within:text-[#1B9EB2] transition-colors"
        >
          {label}
        </label>
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full bg-transparent text-sm font-medium text-foreground placeholder:font-normal placeholder:text-muted-foreground/60 focus:outline-none mt-0.5"
        />
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}

function AuthExperience({
  variant = "page",
  initialMode = "login",
  onSuccess,
}) {
  const {
    authBusy,
    triggerGoogleLogin,
    loginWithEmail,
    registerWithEmail,
  } = useAuth();

  const isModal = variant === "modal";
  const [mode, setMode] = useState(initialMode);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const result =
      mode === "signup"
        ? await registerWithEmail({ firstName, lastName, email, password })
        : await loginWithEmail({ email, password });

    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }

    if (typeof onSuccess === "function") {
      onSuccess(result.user);
    }
  };

  const surfaceBgClass = isModal ? "bg-card" : "bg-background";
  const waveFillClass = isModal ? "text-card" : "text-background";
  const rootLayoutClass = isModal
    ? ""
    : "flex-1 lg:flex-none min-h-[100dvh] sm:min-h-0 grid-rows-[auto_1fr] sm:grid-rows-1";

  return (
    <div
      className={`grid grid-cols-1 lg:grid-cols-12 items-stretch ${rootLayoutClass} ${surfaceBgClass} text-foreground`}
    >
      {/* Mobile Scenic Header */}
      <div
        className={`lg:hidden relative overflow-hidden bg-zinc-900 ${
          isModal
            ? "h-44 sm:h-56"
            : "h-[40dvh] min-h-[240px] max-h-[360px] sm:h-64"
        }`}
      >
        <img
          src="/wonchi2.webp"
          alt="Wonchi Crater Lake Shoreline"
          decoding="async"
          className="h-full w-full object-cover object-[50%_58%] contrast-[1.05] saturate-[1.08]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/15" />

        <div
          className={`absolute inset-x-4 flex items-center justify-between gap-2 text-white ${
            isModal ? "top-3" : "top-4"
          }`}
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-black/35 backdrop-blur-md px-2.5 py-1 border border-white/25"
          >
            <img
              src="/planexalogo.jpeg"
              alt="PLANEXA"
              className="h-5 w-5 rounded-md object-contain bg-white"
            />
            <span className="font-display text-xs font-bold tracking-wide">
              PLANEXA
            </span>
          </Link>

          {!isModal && (
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-full bg-black/35 backdrop-blur-md border border-white/25 px-3 py-1 text-[11px] font-medium text-white hover:bg-black/55 transition-colors"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Home</span>
            </Link>
          )}
        </div>

        {/* Bottom Organic Wave Seam Transition */}
        <svg
          viewBox="0 0 400 28"
          preserveAspectRatio="none"
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-px inset-x-0 w-full h-7 sm:h-6 ${waveFillClass}`}
        >
          <path
            d="M0,28 L0,16 C68,2 142,24 218,12 C288,1 348,18 400,8 L400,28 Z"
            fill="currentColor"
          />
          <path
            d="M0,13 C68,-1 142,21 218,9 C288,-2 348,15 400,5"
            fill="none"
            stroke="currentColor"
            className="text-border dark:text-white/25"
            strokeWidth="1.2"
            strokeDasharray="4 6"
          />
        </svg>
      </div>

      {/* Left Interactive Form Column */}
      <div
        className={`lg:col-span-7 flex flex-col justify-start sm:justify-between ${
          isModal ? "p-5 sm:p-8" : "px-5 pt-2 pb-6 sm:p-8 lg:p-12"
        }`}
      >
        <div className="w-full max-w-lg mx-auto lg:mx-0">
          {/* Integrated Brand & Quick Mode Bar (Desktop Page View) */}
          {!isModal && (
            <div className="hidden lg:flex items-center justify-between gap-4 mb-7">
              <Link to="/" className="inline-flex items-center gap-2.5 group">
                <div className="h-9 w-9 bg-white border border-zinc-200/80 rounded-xl shadow-sm overflow-hidden flex items-center justify-center shrink-0">
                  <img
                    src="/planexalogo.jpeg"
                    alt="PLANEXA"
                    className="h-full w-full object-contain scale-[1.48]"
                  />
                </div>
                <span className="font-display text-base font-bold tracking-tight text-foreground">
                  PLANEXA<span className="text-[#1B9EB2]">.</span>
                </span>
              </Link>

              <div className="flex items-center gap-5 text-xs font-semibold">
                <Link
                  to="/"
                  className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                >
                  Home
                </Link>
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className={`transition-colors ${
                    mode === "login"
                      ? "text-[#1B9EB2]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className={`transition-colors ${
                    mode === "signup"
                      ? "text-[#1B9EB2]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Join
                </button>
              </div>
            </div>
          )}

          {/* Compact Mobile Mode Switcher */}
          <div className="lg:hidden grid grid-cols-2 rounded-xl bg-muted p-1 border border-border/60 mb-3.5 sm:mb-4">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                mode === "login"
                  ? "bg-background text-[#1B9EB2] shadow-sm"
                  : "text-muted-foreground"
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                mode === "signup"
                  ? "bg-background text-[#1B9EB2] shadow-sm"
                  : "text-muted-foreground"
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Editorial Headline */}
          <div className="space-y-1">
            <p className="hidden sm:block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {mode === "signup" ? "START FOR FREE" : "WELCOME BACK"}
            </p>
            <h1
              className={`font-display font-bold tracking-tight text-foreground leading-tight ${
                isModal ? "text-xl sm:text-3xl" : "text-2xl sm:text-[2.25rem]"
              }`}
            >
              {mode === "signup"
                ? "Create new account"
                : "Sign in to your account"}
              <span className="text-[#1B9EB2]">.</span>
            </h1>
            <p className="hidden lg:block text-sm text-muted-foreground pt-0.5">
              {mode === "signup" ? (
                <>
                  Already a member?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="font-semibold text-[#1B9EB2] hover:underline"
                  >
                    Log In
                  </button>
                </>
              ) : (
                <>
                  New to PLANEXA?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("signup")}
                    className="font-semibold text-[#1B9EB2] hover:underline"
                  >
                    Create account
                  </button>
                </>
              )}
            </p>
          </div>

          {/* Email + Google Auth Form */}
          <form onSubmit={handleSubmit} className="mt-3.5 sm:mt-6 space-y-2.5 sm:space-y-3.5">
            {mode === "signup" && (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <AuthInputField
                  id={`auth-first-${variant}`}
                  label="First name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Bikila"
                  autoComplete="given-name"
                  rightSlot={
                    <Contact className="h-4 w-4 text-muted-foreground" />
                  }
                />
                <AuthInputField
                  id={`auth-last-${variant}`}
                  label="Last name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Keneni"
                  autoComplete="family-name"
                  rightSlot={
                    <Contact className="h-4 w-4 text-muted-foreground" />
                  }
                />
              </div>
            )}

            <AuthInputField
              id={`auth-email-${variant}`}
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              rightSlot={<Mail className="h-4 w-4 text-muted-foreground" />}
            />

            <AuthInputField
              id={`auth-password-${variant}`}
              label="Password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                mode === "signup"
                  ? "Minimum 6 characters"
                  : "Enter your password"
              }
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-muted-foreground hover:text-[#1B9EB2] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              }
            />

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2 text-xs text-destructive"
              >
                {errorMsg}
              </div>
            )}

            {/* Primary Submit CTA + Google Option */}
            <div className="pt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              <button
                type="button"
                disabled={authBusy}
                onClick={() => triggerGoogleLogin()}
                className="order-2 sm:order-1 h-11 sm:h-12 rounded-full border border-border bg-muted/60 hover:bg-background hover:border-[#1B9EB2]/60 text-foreground font-semibold text-sm flex items-center justify-center gap-2.5 px-4 transition-all disabled:opacity-60"
              >
                <FcGoogle className="h-5 w-5 shrink-0" />
                <span>Continue with Google</span>
              </button>

              <button
                type="submit"
                disabled={authBusy}
                className="order-1 sm:order-2 h-11 sm:h-12 rounded-full bg-[#1B9EB2] hover:bg-[#158394] text-white font-semibold text-sm shadow-lg shadow-[#1B9EB2]/25 flex items-center justify-center gap-2 px-5 transition-colors disabled:opacity-60"
              >
                {authBusy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {mode === "signup" ? "Create account" : "Log In"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Account Feature Details (Desktop/Tablet) & Compact Security Notice */}
        <div className="mt-5 sm:mt-6 pt-3.5 sm:pt-5 border-t border-border/70 w-full max-w-lg mx-auto lg:mx-0 space-y-3">
          <div className="hidden sm:grid sm:grid-cols-3 gap-2.5">
            {AUTH_HIGHLIGHTS.map((item) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-border/60 bg-muted/35 p-2.5 flex items-start gap-2.5"
                >
                  <span className="h-7 w-7 rounded-lg bg-[#1B9EB2]/10 border border-[#1B9EB2]/20 text-[#1B9EB2] flex items-center justify-center shrink-0">
                    <IconComp className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[11px] font-semibold text-foreground leading-tight">
                      {item.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0" />
            <span>
              Protected by Google &amp; Email Auth · Instant workspace sync
            </span>
          </div>
        </div>
      </div>

      {/* Right Organic Wavy Scenic Showcase Column */}
      <div className="hidden lg:block lg:col-span-5 relative min-h-[560px] overflow-hidden bg-zinc-900">
        <img
          src="/Wenchi%20Lake.webp"
          alt="Wonchi Crater Lake, Ethiopia"
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center contrast-[1.05] saturate-[1.08] dark:brightness-[0.88]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent pointer-events-none" />

        {/* Organic Wavy Left Mask + Dashed Travel Trail Outline */}
        <svg
          viewBox="0 0 150 900"
          preserveAspectRatio="none"
          aria-hidden="true"
          className={`absolute inset-y-0 -left-px h-full w-32 z-10 pointer-events-none ${waveFillClass}`}
        >
          <path
            d="M0,0 L142,0 C115,62 64,95 62,155 C60,218 112,265 110,338 C108,410 42,462 46,540 C50,620 112,670 96,748 C82,812 28,855 8,900 L0,900 Z"
            fill="currentColor"
          />
          <path
            d="M126,0 C99,62 48,95 46,155 C44,218 96,265 94,338 C92,410 26,462 30,540 C34,620 96,670 80,748 C66,812 12,855 -8,900"
            fill="none"
            stroke="currentColor"
            className="text-border dark:text-white/25"
            strokeWidth="1.5"
            strokeDasharray="5 7"
          />
        </svg>
      </div>
    </div>
  );
}

export default AuthExperience;
