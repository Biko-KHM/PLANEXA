import React from "react";
import { FcGoogle } from "react-icons/fc";
import {
  ArrowRight,
  BookmarkCheck,
  History,
  LayoutDashboard,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/context/auth-context";

const AUTH_HIGHLIGHTS = [
  {
    icon: BookmarkCheck,
    title: "Saved Curated Plans",
    detail: "Keep intelligent itineraries & hotel picks synced per account.",
    iconClass: "text-[#1B9EB2]",
    bgClass: "bg-[#1B9EB2]/10 border-[#1B9EB2]/20",
  },
  {
    icon: History,
    title: "Per-Email Search History",
    detail: "Revisit past place searches & destinations in one click.",
    iconClass: "text-[#1B9EB2]",
    bgClass: "bg-[#1B9EB2]/10 border-[#1B9EB2]/20",
  },
  {
    icon: LayoutDashboard,
    title: "Personal Travel Dashboard",
    detail: "Manage routes and open any stop directly in Maps.",
    iconClass: "text-[#1B9EB2]",
    bgClass: "bg-[#1B9EB2]/10 border-[#1B9EB2]/20",
  },
];

function AuthDialog() {
  const { openAuthDialog, setOpenAuthDialog, triggerGoogleLogin } = useAuth();

  return (
    <Dialog open={openAuthDialog} onOpenChange={setOpenAuthDialog}>
      <DialogContent className="p-0 overflow-hidden w-[calc(100%-2rem)] sm:max-w-[680px] rounded-3xl sm:rounded-3xl border border-border/80 bg-card shadow-2xl gap-0 [&>button]:h-8 [&>button]:w-8 [&>button]:rounded-full [&>button]:flex [&>button]:items-center [&>button]:justify-center [&>button]:bg-background/85 [&>button]:backdrop-blur-md [&>button]:border [&>button]:border-border/70 [&>button]:text-foreground [&>button]:opacity-90 [&>button]:hover:opacity-100 [&>button]:right-3.5 [&>button]:top-3.5">
        <div className="flex flex-col sm:flex-row">
          {/* Left / Top Scenic Showcase Panel */}
          <div className="relative sm:w-[43%] h-36 sm:h-auto overflow-hidden bg-zinc-900 dark:bg-zinc-950 shrink-0 transition-colors">
            {/* Native landscape photo for narrow mobile top banner */}
            <img
              src="/wonchi2.webp"
              alt="Wonchi Crater Lake Shoreline"
              loading="lazy"
              decoding="async"
              className="sm:hidden absolute inset-0 h-full w-full object-cover object-center contrast-[1.05] saturate-[1.1] dark:brightness-[0.85] transition-all"
            />
            {/* Native portrait photo for tall desktop/tablet panel (crisp, zero zoom blur) */}
            <img
              src="/Wenchi%20Lake.webp"
              alt="Wonchi Crater Lake, Ethiopia"
              loading="lazy"
              decoding="async"
              className="hidden sm:block absolute inset-0 h-full w-full object-cover object-center contrast-[1.06] saturate-[1.12] dark:brightness-[0.86] transition-all"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/10 dark:from-zinc-950/80 dark:via-zinc-950/25 dark:to-zinc-950/20 transition-colors" />

            <div className="relative z-10 h-full p-5 flex flex-col justify-between">
              {/* Brand Identity */}
              <div className="inline-flex items-center gap-2.5 w-fit rounded-2xl border border-white/70 dark:border-white/15 bg-white/90 dark:bg-zinc-950/85 backdrop-blur-md px-2.5 py-1.5 shadow-md transition-colors">
                <div className="h-8 w-8 bg-white border border-zinc-200/80 dark:border-white/30 rounded-xl shadow-sm overflow-hidden flex items-center justify-center shrink-0">
                  <img
                    src="/planexalogo.jpeg"
                    alt="PLANEXA"
                    className="h-full w-full object-contain scale-[1.48]"
                  />
                </div>
                <div className="leading-tight pr-1">
                  <p className="font-display text-xs font-bold tracking-wider text-zinc-900 dark:text-white">
                    PLANEXA
                  </p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#1B9EB2]">
                    AI Travel Planner
                  </p>
                </div>
              </div>

              {/* Frosted Trip Preview Card (Desktop / Tablet) */}
              <div className="hidden sm:block rounded-2xl border border-white/70 dark:border-white/15 bg-white/90 dark:bg-zinc-950/85 backdrop-blur-md p-3.5 text-zinc-900 dark:text-white shadow-xl space-y-2 transition-colors">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                  <span className="inline-flex items-center gap-1.5 text-[#1B9EB2] font-semibold">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1B9EB2] animate-pulse" />
                    Cloud Workspace
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    3 Days
                  </span>
                </div>
                <p className="font-display text-sm font-semibold leading-snug">
                  Wonchi Crater &amp; Eco Lodge
                </p>
                <div className="flex items-center gap-1.5 text-[11px] text-zinc-600 dark:text-zinc-300 pt-0.5">
                  <MapPin className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0" />
                  <span className="truncate">
                    Intelligent &amp; Curated Itinerary
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Auth Action Panel */}
          <div className="sm:w-[57%] p-6 sm:p-7 flex flex-col justify-between bg-card text-card-foreground">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#1B9EB2]/25 bg-[#1B9EB2]/10 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[#1B9EB2] mb-3">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1B9EB2]" />
                <span>Account Access</span>
              </div>

              <DialogHeader className="text-left space-y-1.5">
                <DialogTitle className="font-display text-2xl font-bold tracking-tight text-foreground">
                  Sign in to{" "}
                  <span className="text-[#1B9EB2]">unlock your trips</span>
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Connect your Google account to save custom itineraries and
                  pick up seamlessly across devices.
                </DialogDescription>
              </DialogHeader>

              {/* Feature Highlights */}
              <div className="mt-5 space-y-2.5">
                {AUTH_HIGHLIGHTS.map((item) => {
                  const IconComp = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 rounded-xl border border-border/60 bg-background/60 p-2.5 transition-colors hover:border-[#1B9EB2]/35"
                    >
                      <div
                        className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 ${item.bgClass}`}
                      >
                        <IconComp className={`h-4 w-4 ${item.iconClass}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-xs font-semibold text-foreground leading-tight">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => triggerGoogleLogin()}
                className="group w-full p-[1.5px] rounded-2xl bg-[#1B9EB2] shadow-md hover:shadow-xl hover:shadow-[#1B9EB2]/20 hover:scale-[1.01] transition-all active:scale-[0.99]"
              >
                <span className="w-full h-12 rounded-[14.5px] bg-white text-[#1B9EB2] hover:bg-zinc-50 dark:bg-zinc-950 dark:text-[#1B9EB2] dark:hover:bg-zinc-900 px-3 flex items-center justify-between transition-colors">
                  <span className="h-8 w-8 rounded-xl bg-zinc-100 dark:bg-white flex items-center justify-center shadow-sm shrink-0">
                    <FcGoogle className="h-5 w-5" />
                  </span>
                  <span className="font-display text-sm sm:text-[15px] font-semibold">
                    Sign In With Google
                  </span>
                  <span className="w-8 flex items-center justify-end pr-1 shrink-0">
                    <ArrowRight className="h-4 w-4 text-[#1B9EB2] group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </span>
              </button>

              <div className="mt-3.5 pt-3 border-t border-border/60 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0" />
                <span>Protected by Google Sign-In · Instant one-click access</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default AuthDialog;
