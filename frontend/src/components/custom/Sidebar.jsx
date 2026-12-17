import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/auth-context";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  ArrowUpRight,
  Bell,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Compass,
  History,
  LayoutDashboard,
  LogOut,
  MapPin,
  PanelLeft,
  Plus,
  PlusCircle,
  Trash2,
  X,
} from "lucide-react";

function SidebarInner({
  collapsed = false,
  drawer = false,
  onNavigate = null,
  onToggleCollapse = null,
  onClose = null,
}) {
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

  const latestSearch = searchHistory?.[0] || null;
  const latestSearchMeta = latestSearch
    ? [
        latestSearch.noOfDays ? `${latestSearch.noOfDays} Days` : null,
        latestSearch.budget || null,
      ]
        .filter(Boolean)
        .join(" · ") ||
      (latestSearch.searchedAt
        ? new Date(latestSearch.searchedAt).toLocaleDateString()
        : "Recent search")
    : "";

  const navItems = [
    {
      label: "Dashboard",
      path: "/",
      matchPaths: ["/", "/dashboard"],
      icon: LayoutDashboard,
    },
    { label: "Create Trip", path: "/create-trip", icon: PlusCircle },
    {
      label: "My Trips",
      path: "/my-trips",
      icon: Briefcase,
      badge: userTrips.length,
    },
    { label: "Explore", path: "/explore", icon: Compass },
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

  const handleLogout = () => {
    logout();
    if (onNavigate) onNavigate();
    navigate("/");
  };

  return (
    <div
      className={`relative h-full bg-[#0E3F4E] text-white flex flex-col justify-between transition-all duration-300 overflow-hidden ${
        drawer
          ? "w-[272px] max-w-[82vw] rounded-r-3xl border-r border-white/10 shadow-2xl"
          : collapsed
          ? "w-[66px]"
          : "w-[224px]"
      }`}
    >
      {/* Top Section: Workspace Identity Card + Navigation List */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col">
        {/* Workspace Identity Card */}
        <div className="px-3 pt-4 pb-2.5">
          <div
            className={`rounded-2xl border border-white/[0.08] bg-[#0A313D] flex ${
              collapsed
                ? "flex-col items-center gap-1.5 p-1.5"
                : "items-center justify-between gap-2 p-2.5"
            }`}
          >
            <Link
              to="/"
              onClick={() => onNavigate && onNavigate()}
              className="flex items-center gap-2.5 min-w-0 group select-none focus:outline-none"
              title="PLANEXA Dashboard"
            >
              <div className="h-8 w-8 rounded-lg bg-white shadow-sm overflow-hidden flex items-center justify-center shrink-0">
                <img
                  src="/planexalogo.jpeg"
                  alt="PLANEXA"
                  className="h-full w-full object-contain scale-[1.48] group-hover:scale-[1.58] transition-transform duration-300"
                />
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <span className="block font-display font-bold text-xs tracking-tight truncate text-white leading-tight">
                    PLANEXA
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#B8E8F0] truncate leading-tight">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3CD2E6] shrink-0" />
                    <span className="truncate">
                      {user?.given_name || user?.name || "Travel Workspace"}
                    </span>
                  </span>
                </div>
              )}
            </Link>

            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                title="Close menu"
                className="h-7 w-7 rounded-lg text-white/75 hover:text-white hover:bg-white/10 focus:outline-none flex items-center justify-center shrink-0 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            ) : onToggleCollapse ? (
              <button
                type="button"
                onClick={onToggleCollapse}
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="h-7 w-7 rounded-lg text-white/70 hover:text-white hover:bg-white/10 focus:outline-none flex items-center justify-center shrink-0 transition-colors"
              >
                <PanelLeft className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Single Clean NAVIGATION Section */}
        <div className="flex-1 min-h-0 overflow-y-auto px-3 pt-2 pb-3">
          {!collapsed && (
            <p className="px-2.5 pb-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#8DC8D3]/75">
              Navigation
            </p>
          )}

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.matchPaths
                ? item.matchPaths.includes(location.pathname)
                : location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => onNavigate && onNavigate()}
                  title={collapsed ? item.label : undefined}
                  className={`relative flex items-center transition-colors overflow-hidden focus:outline-none ${
                    collapsed
                      ? "justify-center h-9 w-9 mx-auto rounded-xl"
                      : "justify-between px-3 py-2.5 rounded-xl"
                  } ${
                    active
                      ? "bg-[#15596B] text-white font-semibold"
                      : "text-white/75 hover:bg-white/[0.07] hover:text-white"
                  }`}
                >
                  {active && !collapsed && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#3CD2E6]"
                    />
                  )}

                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-[#6CE3F2]" : "text-white/75"
                      }`}
                    />
                    {!collapsed && (
                      <span className="text-[13px] truncate">{item.label}</span>
                    )}
                  </span>

                  {!collapsed && item.badge > 0 && (
                    <span
                      className={`font-mono text-[10px] font-semibold h-4 min-w-[18px] px-1.5 rounded-full inline-flex items-center justify-center leading-none ${
                        active
                          ? "bg-[#0E3F4E] text-white"
                          : "bg-[#15596B] text-[#B8EFF6]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            {/* Search History Row */}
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
                className={`relative w-full flex items-center transition-colors overflow-hidden focus:outline-none ${
                  collapsed
                    ? "justify-center h-9 w-9 mx-auto rounded-xl"
                    : "justify-between px-3 py-2.5 rounded-xl"
                } ${
                  historyExpanded && !collapsed
                    ? "bg-[#15596B] text-white font-semibold"
                    : "text-white/75 hover:bg-white/[0.07] hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <History
                    className={`h-4 w-4 shrink-0 ${
                      historyExpanded && !collapsed
                        ? "text-[#6CE3F2]"
                        : "text-white/75"
                    }`}
                  />
                  {!collapsed && (
                    <span className="text-[13px] truncate">Search History</span>
                  )}
                </span>

                {!collapsed && (
                  <span className="flex items-center gap-1 shrink-0">
                    {searchHistory.length > 0 && (
                      <span className="bg-[#15596B] text-[#B8EFF6] font-mono text-[10px] font-semibold h-4 min-w-[18px] px-1.5 rounded-full inline-flex items-center justify-center leading-none">
                        {searchHistory.length}
                      </span>
                    )}
                    {historyExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5 text-white/75" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 text-white/75" />
                    )}
                  </span>
                )}
              </button>

              {!collapsed && historyExpanded && (
                <div className="mt-1.5 ml-3 pl-2.5 pr-1.5 py-1.5 rounded-xl bg-[#0A313D]/65 border-l-2 border-[#1B9EB2]/60 space-y-1">
                  {searchHistory.length === 0 ? (
                    <p className="text-xs text-white/65 py-1.5 px-2">
                      No searches saved yet.
                    </p>
                  ) : (
                    searchHistory.slice(0, 5).map((item) => (
                      <div
                        key={item.id}
                        className="group flex items-center justify-between gap-1 rounded-lg px-2 py-1.5 text-xs hover:bg-white/[0.07] transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => handleHistoryClick(item)}
                          className="flex items-center gap-1.5 min-w-0 flex-1 text-left text-white/85 group-hover:text-white focus:outline-none"
                        >
                          <MapPin className="h-3 w-3 text-[#6CE3F2] shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSearchItem(item.id)}
                          className="opacity-0 group-hover:opacity-100 p-0.5 text-white/70 hover:text-white shrink-0 focus:outline-none"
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

      {/* Bottom Recent Search Card (only if non-empty) + Logout Dock */}
      <div className="relative z-10 px-3 pb-3.5 pt-2.5 space-y-2.5 border-t border-white/10">
        {latestSearch &&
          (!collapsed ? (
            <button
              type="button"
              onClick={() => handleHistoryClick(latestSearch)}
              className="group relative block w-full h-20 rounded-xl overflow-hidden shadow-md border border-white/10 text-left focus:outline-none"
            >
              <img
                src="/wonchi2.webp"
                alt={latestSearch.label}
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#072630]/95 via-[#0E3F4E]/45 to-transparent" />

              <div className="relative z-10 h-full p-2.5 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full bg-[#1B9EB2] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider">
                    Recent Search
                  </span>
                  <span className="h-5 w-5 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center group-hover:bg-[#1B9EB2] transition-colors">
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>

                <div className="min-w-0">
                  <p className="font-display text-xs font-bold leading-tight truncate">
                    {latestSearch.label}
                  </p>
                  <p className="font-mono text-[10px] text-[#B8E8F0] mt-0.5 truncate">
                    {latestSearchMeta}
                  </p>
                </div>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleHistoryClick(latestSearch)}
              title={`Recent search: ${latestSearch.label}`}
              className="mx-auto h-10 w-10 rounded-xl bg-[#0A313D] border border-white/10 text-[#9FF2FB] flex items-center justify-center hover:bg-[#1B9EB2] hover:text-white transition-colors focus:outline-none"
            >
              <ArrowUpRight className="h-4 w-4" />
            </button>
          ))}

        {drawer && user?.email && (
          <p className="px-1 text-[10px] text-white/65 truncate">
            Signed in as {user.email}
          </p>
        )}

        {/* Bottom Logout Button */}
        {collapsed ? (
          <div className="flex justify-center">
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  title={user?.name || user?.email}
                  className="h-10 w-10 rounded-xl border border-white/[0.08] bg-[#0A313D] hover:bg-rose-500/20 flex items-center justify-center text-white/85 hover:text-rose-100 transition-colors focus:outline-none"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </PopoverTrigger>
              <PopoverContent side="right" className="w-56 space-y-2.5">
                <div className="border-b pb-2">
                  <p className="text-sm font-semibold truncate">{user?.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user?.email}
                  </p>
                </div>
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
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-xl border border-white/[0.08] bg-[#0A313D] hover:bg-rose-500/20 px-3 py-2 flex items-center gap-2.5 text-[13px] font-medium text-white/85 hover:text-rose-100 transition-colors focus:outline-none"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Logout</span>
          </button>
        )}
      </div>
    </div>
  );
}

function Sidebar() {
  const {
    user,
    userTrips,
    searchHistory,
    sidebarCollapsed,
    toggleSidebarCollapsed,
    mobileSidebarOpen,
    setMobileSidebarOpen,
  } = useAuth();
  const navigate = useNavigate();

  const openNotificationDestination = (item) => {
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

  if (!user) return null;

  return (
    <>
      {/* Full-Height Sidebar Container (#0E3F4E) */}
      <aside className="hidden md:block shrink-0 sticky top-0 h-screen z-30">
        <SidebarInner
          collapsed={sidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapsed}
        />
      </aside>

      {/* Mobile Connected Workspace Top Bar (#0E3F4E) */}
      <header className="md:hidden sticky top-0 z-30 w-full bg-[#0E3F4E] text-white px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open navigation menu"
            title="Open menu"
            className="h-9 w-9 rounded-xl border border-white/10 bg-[#0A313D] hover:bg-[#15596B] text-white flex items-center justify-center shrink-0 transition-colors focus:outline-none"
          >
            <PanelLeft className="h-4 w-4" />
          </button>

          <Link
            to="/"
            className="flex items-center gap-2 min-w-0 select-none focus:outline-none"
          >
            <div className="h-8 w-8 rounded-lg bg-white shadow-sm overflow-hidden flex items-center justify-center shrink-0">
              <img
                src="/planexalogo.jpeg"
                alt="PLANEXA"
                className="h-full w-full object-contain scale-[1.48]"
              />
            </div>
            <div className="min-w-0">
              <span className="block font-display text-xs font-bold tracking-tight text-white leading-none truncate">
                PLANEXA
              </span>
              <span className="mt-0.5 flex items-center gap-1 text-[10px] text-[#B8EDF4]/85 leading-none truncate">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3FE0EE] shrink-0" />
                <span className="truncate">
                  {user?.given_name || user?.name || "Workspace"}
                </span>
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/create-trip"
            className="h-8 px-3 rounded-full bg-[#1B9EB2] hover:bg-[#158394] text-white text-[11px] font-semibold inline-flex items-center gap-1 shadow-sm transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Trip</span>
          </Link>

          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label="Notifications"
                title="Notifications"
                className="relative h-8 w-8 rounded-full border border-white/10 bg-[#0A313D] hover:bg-[#15596B] text-white flex items-center justify-center shrink-0 transition-colors focus:outline-none"
              >
                <Bell className="h-4 w-4" />
                {(searchHistory.length > 0 || userTrips.length > 0) && (
                  <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-amber-400" />
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64 p-3 space-y-2">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-display text-xs font-bold">
                  Notifications
                </span>
                <span className="font-mono text-[10px] text-[#1B9EB2]">
                  {userTrips.length} trips · {searchHistory.length} saved
                </span>
              </div>
              {searchHistory.length === 0 ? (
                <p className="text-xs text-muted-foreground py-2">
                  No recent activity yet.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {searchHistory.slice(0, 4).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openNotificationDestination(item)}
                      className="w-full text-left rounded-lg px-2 py-1.5 hover:bg-muted flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="truncate font-medium">{item.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </PopoverContent>
          </Popover>
        </div>
      </header>

      {/* Mobile Drawer Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 h-full">
            <SidebarInner
              collapsed={false}
              drawer
              onNavigate={() => setMobileSidebarOpen(false)}
              onClose={() => setMobileSidebarOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
