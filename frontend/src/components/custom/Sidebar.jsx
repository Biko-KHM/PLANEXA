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
  Briefcase,
  ChevronDown,
  ChevronRight,
  Compass,
  History,
  LayoutDashboard,
  LogOut,
  MapPin,
  PanelLeft,
  PlusCircle,
  Trash2,
} from "lucide-react";

function SidebarInner({
  collapsed = false,
  drawer = false,
  onNavigate = null,
  onToggleCollapse = null,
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
          ? "w-[236px] rounded-2xl border border-[#1B9EB2]/30 shadow-2xl"
          : collapsed
          ? "w-[66px]"
          : "w-[224px]"
      }`}
    >
      {/* Subtle Architectural Glow Layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(ellipse_at_top_left,rgba(27,158,178,0.22),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-[radial-gradient(circle_at_bottom_right,rgba(27,158,178,0.14),transparent_65%)]"
      />

      {/* Top Section: Framed Workspace Identity Card + Navigation List */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col">
        {/* Framed Identity Card */}
        <div className="px-3 pt-3.5 pb-2.5">
          <div
            className={`rounded-2xl border border-[#1B9EB2]/30 bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex ${
              collapsed
                ? "flex-col items-center gap-1.5 p-1.5"
                : "items-center justify-between gap-2 p-2"
            }`}
          >
            <Link
              to="/"
              onClick={() => onNavigate && onNavigate()}
              className="flex items-center gap-2 min-w-0 group select-none"
              title="PLANEXA Dashboard"
            >
              <div className="h-8 w-8 rounded-lg bg-white ring-2 ring-[#1B9EB2]/35 shadow-sm overflow-hidden flex items-center justify-center shrink-0">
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
                  <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#B8EDF4]/85 truncate leading-tight">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3FE0EE] shrink-0" />
                    <span className="truncate">
                      {user?.given_name || user?.name || "Travel Workspace"}
                    </span>
                  </span>
                </div>
              )}
            </Link>

            {onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="h-7 w-7 rounded-lg text-white/70 hover:text-white hover:bg-[#1B9EB2]/25 flex items-center justify-center shrink-0 transition-colors"
              >
                <PanelLeft className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Single Clean NAVIGATION Section */}
        <div className="flex-1 min-h-0 overflow-y-auto px-2.5 pt-1.5 pb-2.5">
          {!collapsed && (
            <div className="flex items-center gap-2 px-2.5 pb-2">
              <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#7ADCE8]/75 shrink-0">
                Navigation
              </p>
              <span
                aria-hidden="true"
                className="h-px flex-1 bg-gradient-to-r from-[#1B9EB2]/40 to-transparent"
              />
            </div>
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
                  className={`relative flex items-center border transition-all overflow-hidden ${
                    collapsed
                      ? "justify-center h-9 w-9 mx-auto rounded-xl"
                      : "justify-between px-3 py-2 rounded-xl"
                  } ${
                    active
                      ? "bg-gradient-to-r from-[#1B9EB2]/30 to-[#1B9EB2]/10 border-[#1B9EB2]/35 text-white font-semibold shadow-[0_6px_16px_-6px_rgba(27,158,178,0.45)]"
                      : "border-transparent text-white/75 hover:bg-white/[0.06] hover:border-white/[0.08] hover:text-white"
                  }`}
                >
                  {active && !collapsed && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-[#3FE0EE] shadow-[0_0_8px_rgba(63,224,238,0.85)]"
                    />
                  )}

                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-[#5AE6F5]" : "text-white/75"
                      }`}
                    />
                    {!collapsed && (
                      <span className="text-[13px] truncate">{item.label}</span>
                    )}
                  </span>

                  {!collapsed && item.badge > 0 && (
                    <span className="bg-[#1B9EB2]/25 border border-[#1B9EB2]/45 text-[#9FF2FB] font-mono text-[10px] font-semibold h-4 min-w-[18px] px-1.5 rounded-full inline-flex items-center justify-center leading-none">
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
                className={`relative w-full flex items-center border transition-all overflow-hidden ${
                  collapsed
                    ? "justify-center h-9 w-9 mx-auto rounded-xl"
                    : "justify-between px-3 py-2 rounded-xl"
                } ${
                  historyExpanded && !collapsed
                    ? "bg-[#1B9EB2]/20 border-[#1B9EB2]/30 text-white font-semibold"
                    : "border-transparent text-white/75 hover:bg-white/[0.06] hover:border-white/[0.08] hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <History
                    className={`h-4 w-4 shrink-0 ${
                      historyExpanded && !collapsed
                        ? "text-[#5AE6F5]"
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
                      <span className="bg-[#1B9EB2]/25 border border-[#1B9EB2]/45 text-[#9FF2FB] font-mono text-[10px] font-semibold h-4 min-w-[18px] px-1.5 rounded-full inline-flex items-center justify-center leading-none">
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
                <div className="mt-1.5 ml-4 pl-2.5 border-l border-[#1B9EB2]/35 space-y-1">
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
                          className="flex items-center gap-1.5 min-w-0 flex-1 text-left text-white/85 group-hover:text-white"
                        >
                          <MapPin className="h-3 w-3 text-[#5AE6F5] shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSearchItem(item.id)}
                          className="opacity-0 group-hover:opacity-100 p-0.5 text-white/70 hover:text-white shrink-0"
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

      {/* Bottom Recent Search Card (only if non-empty) + Outlined Logout Card */}
      <div className="relative z-10 px-3 pb-3 pt-2.5 space-y-2.5 border-t border-[#1B9EB2]/20">
        {latestSearch &&
          (!collapsed ? (
            <button
              type="button"
              onClick={() => handleHistoryClick(latestSearch)}
              className="group relative block w-full h-20 rounded-xl overflow-hidden shadow-lg border border-[#1B9EB2]/35 text-left"
            >
              <img
                src="/wonchi2.webp"
                alt={latestSearch.label}
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#082934]/95 via-[#0E3F4E]/50 to-transparent" />

              <div className="relative z-10 h-full p-2.5 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#1B9EB2] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider shadow-sm">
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
                  <p className="font-mono text-[10px] text-[#B8EDF4]/85 mt-0.5 truncate">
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
              className="mx-auto h-10 w-10 rounded-xl bg-white/[0.07] border border-[#1B9EB2]/30 text-[#9FF2FB] flex items-center justify-center hover:bg-[#1B9EB2] hover:border-[#1B9EB2] hover:text-white transition-colors"
            >
              <ArrowUpRight className="h-4 w-4" />
            </button>
          ))}

        {/* Outlined Bottom Logout Button */}
        {collapsed ? (
          <div className="flex justify-center">
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  title={user?.name || user?.email}
                  className="h-10 w-10 rounded-xl border border-white/15 bg-white/[0.05] hover:bg-rose-500/15 hover:border-rose-400/40 flex items-center justify-center text-white/85 hover:text-rose-100 transition-colors"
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
            className="w-full rounded-xl border border-white/15 bg-white/[0.05] hover:bg-rose-500/15 hover:border-rose-400/40 px-3 py-2 flex items-center gap-2.5 text-[13px] font-medium text-white/85 hover:text-rose-100 transition-colors"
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
    sidebarCollapsed,
    toggleSidebarCollapsed,
    mobileSidebarOpen,
    setMobileSidebarOpen,
  } = useAuth();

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

      {/* Mobile Floating Drawer Trigger */}
      {!mobileSidebarOpen && (
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          title="Open menu"
          className="md:hidden fixed top-3 left-3 z-40 p-2 rounded-xl bg-[#0E3F4E] border border-[#1B9EB2]/35 shadow-md text-white hover:bg-[#144E60] transition-colors"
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
              drawer
              onNavigate={() => setMobileSidebarOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
