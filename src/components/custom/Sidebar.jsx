import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/auth-context";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Home,
  LayoutDashboard,
  PlusCircle,
  Briefcase,
  History,
  ChevronRight,
  ChevronDown,
  PanelLeft,
  Bell,
  ArrowUpRight,
  Compass,
  MapPin,
  Trash2,
  LogOut,
  X,
} from "lucide-react";

function SidebarInner({ collapsed = false, onNavigate = null }) {
  const {
    user,
    userTrips,
    searchHistory,
    removeSearchItem,
    logout,
    setSidebarCollapsed,
  } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const [cardDismissed, setCardDismissed] = useState(
    () => localStorage.getItem("planexa_sidebar_card_dismissed") === "true"
  );

  const latestTrip = userTrips?.[0];
  const activityCount = userTrips.length + searchHistory.length;

  const navItems = [
    { label: "Home", path: "/", icon: Home },
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Create Trip", path: "/create-trip", icon: PlusCircle },
    {
      label: "My Trips",
      path: "/my-trips",
      icon: Briefcase,
      badge: userTrips.length,
    },
  ];

  const handleHistoryClick = (item) => {
    if (onNavigate) onNavigate();
    if (item?.tripId) {
      navigate(`/view-trip/${item.tripId}`);
      return;
    }
    navigate("/create-trip", {
      state: {
        prefillLocation: item?.location || { label: item?.label, value: null },
      },
    });
  };

  const handleDismissCard = () => {
    setCardDismissed(true);
    localStorage.setItem("planexa_sidebar_card_dismissed", "true");
  };

  const handleOpenCollapsedNotification = () => {
    setCardDismissed(false);
    localStorage.setItem("planexa_sidebar_card_dismissed", "false");
    setSidebarCollapsed(false);
    localStorage.setItem("planexa_sidebar_collapsed", "false");
  };

  const handleLogout = () => {
    logout();
    if (onNavigate) onNavigate();
    navigate("/");
  };

  return (
    <div
      className={`h-full rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#18181b] text-foreground shadow-xl flex flex-col justify-between transition-all duration-300 overflow-hidden ${
        collapsed ? "w-[68px]" : "w-[248px]"
      }`}
    >
      {/* Top Section: Brand + Navigation */}
      <div className="flex-1 min-h-0 flex flex-col">
        {/* Brand Row */}
        <div
          className={`px-3.5 pt-4 pb-3 flex items-center ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          <Link
            to="/"
            onClick={() => onNavigate && onNavigate()}
            className="flex items-center gap-2.5 min-w-0 group select-none"
            title="PLANEXA Home"
          >
            <div className="h-10 w-10 rounded-xl bg-white border border-zinc-200/90 shadow-sm overflow-hidden flex items-center justify-center shrink-0">
              <img
                src="/planexalogo.jpeg"
                alt="PLANEXA"
                className="h-full w-full object-contain scale-[1.48] group-hover:scale-[1.58] transition-transform duration-300"
              />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <span className="block font-display font-bold text-base tracking-tight truncate text-foreground group-hover:text-[#1B9EB2] transition-colors leading-tight">
                  PLANEXA
                </span>
                <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground truncate leading-tight">
                  AI Planner
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation List */}
        <div className="flex-1 min-h-0 overflow-y-auto px-2.5 pt-2 pb-3">
          {!collapsed && (
            <p className="px-2.5 pb-2 text-xs font-medium text-muted-foreground">
              Navigation
            </p>
          )}

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => onNavigate && onNavigate()}
                  title={collapsed ? item.label : undefined}
                  className={`flex items-center rounded-xl transition-colors ${
                    collapsed
                      ? "justify-center h-10 w-10 mx-auto"
                      : "justify-between px-3 py-2.5"
                  } ${
                    active
                      ? "bg-[#1B9EB2]/10 text-[#1B9EB2] font-semibold border border-[#1B9EB2]/25"
                      : "text-[#1B9EB2]/85 hover:bg-gray-100/70 dark:hover:bg-zinc-800/50 hover:text-[#1B9EB2]"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 ${
                        active ? "text-[#1B9EB2]" : "text-[#1B9EB2]/80"
                      }`}
                    />
                    {!collapsed && (
                      <span className="text-sm truncate">{item.label}</span>
                    )}
                  </span>

                  {!collapsed && item.badge > 0 && (
                    <span className="brand-gradient text-white font-mono text-[11px] font-medium px-1.5 py-0.5 rounded-full min-w-[20px] text-center leading-none">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            {/* Expandable Search History Item */}
            <div>
              <button
                type="button"
                onClick={() => {
                  if (collapsed) {
                    setSidebarCollapsed(false);
                    localStorage.setItem("planexa_sidebar_collapsed", "false");
                    setHistoryExpanded(true);
                  } else {
                    setHistoryExpanded((prev) => !prev);
                  }
                }}
                title={collapsed ? "Search History" : undefined}
                className={`w-full flex items-center rounded-xl transition-colors ${
                  collapsed
                    ? "justify-center h-10 w-10 mx-auto"
                    : "justify-between px-3 py-2.5"
                } ${
                  historyExpanded && !collapsed
                    ? "bg-gray-100 dark:bg-zinc-800/80 text-[#1B9EB2] font-medium"
                    : "text-[#1B9EB2]/85 hover:bg-gray-100/70 dark:hover:bg-zinc-800/50 hover:text-[#1B9EB2]"
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <History className="h-[18px] w-[18px] shrink-0" />
                  {!collapsed && (
                    <span className="text-sm truncate">Search History</span>
                  )}
                </span>

                {!collapsed && (
                  <span className="flex items-center gap-1.5 shrink-0">
                    {searchHistory.length > 0 && (
                      <span className="brand-gradient text-white font-mono text-[11px] font-medium px-1.5 py-0.5 rounded-full min-w-[20px] text-center leading-none">
                        {searchHistory.length}
                      </span>
                    )}
                    {historyExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5" />
                    )}
                  </span>
                )}
              </button>

              {!collapsed && historyExpanded && (
                <div className="mt-1 ml-4 pl-3 border-l border-gray-200 dark:border-zinc-800 space-y-1">
                  {searchHistory.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-1.5 px-2">
                      No searches saved yet.
                    </p>
                  ) : (
                    searchHistory.slice(0, 6).map((item) => (
                      <div
                        key={item.id}
                        className="group flex items-center justify-between gap-1 rounded-lg px-2 py-1.5 text-xs hover:bg-gray-100 dark:hover:bg-zinc-800/70 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => handleHistoryClick(item)}
                          className="flex items-center gap-1.5 min-w-0 flex-1 text-left"
                        >
                          <MapPin className="h-3 w-3 text-[#1B9EB2] shrink-0" />
                          <span className="truncate text-foreground/90">
                            {item.label}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSearchItem(item.id)}
                          className="opacity-0 group-hover:opacity-100 p-0.5 text-muted-foreground hover:text-destructive shrink-0"
                          title="Remove"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </nav>
        </div>
      </div>

      {/* Bottom Section: Highlight Card / Bell + User Card */}
      <div className="p-2.5 space-y-2.5">
        {collapsed ? (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleOpenCollapsedNotification}
              title="Recent activity"
              className="relative h-11 w-11 rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Bell className="h-4 w-4 text-foreground" />
              {activityCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 brand-gradient text-white font-mono text-[10px] font-medium px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none">
                  {activityCount}
                </span>
              )}
            </button>
          </div>
        ) : (
          !cardDismissed && (
            <div className="relative rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50/90 dark:bg-zinc-900/80 p-3 space-y-2.5">
              <button
                type="button"
                onClick={handleDismissCard}
                title="Dismiss"
                className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-gray-200 dark:bg-zinc-700 text-foreground/80 hover:text-foreground flex items-center justify-center shadow-sm transition-transform hover:scale-105"
              >
                <X className="h-3 w-3" />
              </button>

              <div className="flex items-start gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-gray-200/80 dark:bg-zinc-800 flex items-center justify-center shrink-0">
                  <Compass className="h-4 w-4 text-[#1B9EB2]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1B9EB2]" />
                      {latestTrip ? "Latest Trip" : "Ready"}
                    </span>
                    {activityCount > 0 && (
                      <span className="brand-gradient text-white font-mono text-[10px] font-medium px-1.5 py-0.5 rounded-full leading-none">
                        {activityCount}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold truncate mt-0.5">
                    {latestTrip?.userSelection?.location?.label ||
                      "Planexa AI Planner"}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                {latestTrip
                  ? `${latestTrip?.userSelection?.noOfDays || 3} Days • ${
                      latestTrip?.userSelection?.budget || "Custom"
                    } Budget • ${
                      latestTrip?.userSelection?.traveler || "Travel"
                    }`
                  : "Use Google place autocomplete & build an intelligent, curated plan."}
              </p>

              <Link
                to={
                  latestTrip
                    ? `/view-trip/${latestTrip.id}`
                    : "/create-trip"
                }
                onClick={() => onNavigate && onNavigate()}
                className="w-full rounded-lg bg-gray-200/80 dark:bg-zinc-800 hover:bg-gray-300/80 dark:hover:bg-zinc-700 text-[#1B9EB2] py-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>{latestTrip ? "Open latest trip" : "Create a trip"}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )
        )}

        {/* User Footer Card */}
        {collapsed ? (
          <div className="flex justify-center pt-1">
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  title={user?.name || user?.email}
                  className="rounded-full focus:outline-none"
                >
                  <img
                    src={user?.picture || "/planexalogo.jpeg"}
                    onError={(e) => {
                      e.currentTarget.src = "/planexalogo.jpeg";
                    }}
                    alt={user?.name || "User"}
                    className="h-9 w-9 rounded-full border border-gray-200 dark:border-zinc-700 object-cover hover:scale-105 transition-transform"
                  />
                </button>
              </PopoverTrigger>
              <PopoverContent side="right" className="w-56 space-y-2.5">
                <div className="border-b pb-2">
                  <p className="text-sm font-semibold truncate">{user?.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user?.email}
                  </p>
                </div>
                <Link
                  to="/dashboard"
                  className="block text-sm font-medium text-[#1B9EB2] hover:underline transition-colors"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left text-sm text-destructive hover:underline flex items-center gap-1.5"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </PopoverContent>
            </Popover>
          </div>
        ) : (
          <div className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-gray-50/90 dark:bg-zinc-900/80 p-2 flex items-center justify-between gap-2">
            <Link
              to="/dashboard"
              onClick={() => onNavigate && onNavigate()}
              className="flex items-center gap-2.5 min-w-0 flex-1 group"
              title={user?.email}
            >
              <img
                src={user?.picture || "/planexalogo.jpeg"}
                onError={(e) => {
                  e.currentTarget.src = "/planexalogo.jpeg";
                }}
                alt={user?.name || "User"}
                className="h-8 w-8 rounded-full border border-gray-200 dark:border-zinc-700 object-cover shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate group-hover:text-[#1B9EB2] transition-colors">
                  {user?.name || "Traveler"}
                </p>
                <p className="text-[11px] font-semibold brand-text-gradient truncate">
                  Dashboard
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full bg-gray-200/80 dark:bg-zinc-800 hover:bg-red-500/15 hover:text-red-500 px-3 py-1.5 text-xs font-medium transition-colors shrink-0"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Sidebar() {
  const {
    user,
    sidebarCollapsed,
    toggleSidebarCollapsed,
    mobileSidebarOpen,
    setMobileSidebarOpen,
  } = useAuth();

  if (!user) return null;

  return (
    <>
      {/* Desktop Floating Sidebar + External Collapse Toggle */}
      <aside className="hidden md:flex shrink-0 items-start sticky top-0 h-screen z-30">
        <div className="h-full py-3 pl-3">
          <SidebarInner collapsed={sidebarCollapsed} />
        </div>
        <button
          type="button"
          onClick={toggleSidebarCollapsed}
          title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="mt-5 ml-2 mr-1 p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/80 transition-colors"
        >
          <PanelLeft className="h-[18px] w-[18px]" />
        </button>
      </aside>

      {/* Mobile Floating Sidebar Toggle (no top Header overlay when signed in) */}
      {!mobileSidebarOpen && (
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          title="Open menu"
          className="md:hidden fixed top-3 left-3 z-40 p-2 rounded-xl border border-gray-200 dark:border-zinc-800 bg-white/90 dark:bg-[#18181b]/90 backdrop-blur-md shadow-md text-foreground hover:bg-accent transition-colors"
        >
          <PanelLeft className="h-5 w-5" />
        </button>
      )}

      {/* Mobile Drawer Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex p-3">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 h-full">
            <SidebarInner
              collapsed={false}
              onNavigate={() => setMobileSidebarOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
