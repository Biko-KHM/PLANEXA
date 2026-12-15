import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import UserTripCardItem from "@/my-trips/components/UserTripCardItem";
import {
  Briefcase,
  CalendarDays,
  Compass,
  History,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";

function Dashboard() {
  const {
    user,
    requestLogin,
    userTrips,
    searchHistory,
    dataLoading,
    refreshUserData,
    removeSearchItem,
    clearSearches,
    removeTrip,
  } = useAuth();

  const [tripFilter, setTripFilter] = useState("");
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const destinations = new Set();
    let totalDays = 0;
    const budgetCounts = { Cheap: 0, Moderate: 0, Luxury: 0 };

    for (const trip of userTrips) {
      const label = trip?.userSelection?.location?.label;
      if (label) destinations.add(label.toLowerCase());
      const days = Number(trip?.userSelection?.noOfDays || 0);
      if (Number.isFinite(days)) totalDays += days;

      const budget = trip?.userSelection?.budget;
      if (budget && budget in budgetCounts) {
        budgetCounts[budget] += 1;
      }
    }

    for (const item of searchHistory) {
      if (item?.label) destinations.add(item.label.toLowerCase());
    }

    return {
      tripsCount: userTrips.length,
      destinationsCount: destinations.size,
      totalDays,
      searchesCount: searchHistory.length,
      budgetCounts,
    };
  }, [userTrips, searchHistory]);

  const filteredTrips = useMemo(() => {
    const q = tripFilter.trim().toLowerCase();
    if (!q) return userTrips;
    return userTrips.filter((trip) => {
      const label = trip?.userSelection?.location?.label?.toLowerCase() || "";
      const budget = trip?.userSelection?.budget?.toLowerCase() || "";
      return label.includes(q) || budget.includes(q);
    });
  }, [userTrips, tripFilter]);

  if (!user) {
    return (
      <div className="pt-12 px-5 flex items-center justify-center min-h-[75vh]">
        <div className="max-w-md w-full rounded-2xl border bg-card text-card-foreground p-8 text-center shadow-sm space-y-4">
          <img
            src="/planexalogo.jpeg"
            alt="PLANEXA"
            className="h-12 w-12 mx-auto rounded-xl object-cover"
          />
          <h1 className="text-2xl font-bold">Sign in to view your Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Access your saved trips, per-account destination search history, and
            travel analytics.
          </p>
          <button
            type="button"
            onClick={() => requestLogin()}
            className="w-full p-[1.5px] rounded-full bg-[#1B9EB2] shadow-sm hover:shadow-md transition-all active:scale-[0.99]"
          >
            <span className="w-full py-2.5 px-4 rounded-full bg-white text-[#1B9EB2] hover:bg-zinc-50 dark:bg-zinc-950 dark:text-[#1B9EB2] dark:hover:bg-zinc-900 font-semibold text-sm flex items-center justify-center gap-2 transition-colors">
              <span className="h-5 w-5 rounded-full bg-zinc-100 dark:bg-white flex items-center justify-center shrink-0">
                <FcGoogle className="h-4 w-4" />
              </span>
              <span>Sign In With Google</span>
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-14 md:pt-6 pb-12 px-5 sm:px-8 lg:px-10 max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <img
            src={user?.picture || "/planexalogo.jpeg"}
            onError={(e) => {
              e.currentTarget.src = "/planexalogo.jpeg";
            }}
            alt={user?.name || "User"}
            className="h-14 w-14 rounded-full border object-cover shrink-0"
          />
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome back,{" "}
              <span className="brand-text-gradient">
                {user?.given_name || user?.name || "Traveler"}
              </span>
            </h1>
            <p className="text-sm text-muted-foreground">
              Signed in as <span className="font-medium">{user?.email}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="icon"
            onClick={() => refreshUserData(user.email)}
            disabled={dataLoading}
            title="Refresh dashboard"
          >
            <RefreshCw
              className={`h-4 w-4 ${dataLoading ? "animate-spin" : ""}`}
            />
          </Button>
          <Link to="/create-trip">
            <Button className="brand-gradient-btn gap-2">
              <Plus className="h-4 w-4" />
              Plan New Trip
            </Button>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground text-sm">
            <span>Planned Trips</span>
            <Briefcase className="h-4 w-4 text-[#1B9EB2]" />
          </div>
          <p className="font-mono text-3xl font-medium mt-2">{stats.tripsCount}</p>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground text-sm">
            <span>Destinations</span>
            <Compass className="h-4 w-4 text-[#1B9EB2]" />
          </div>
          <p className="font-mono text-3xl font-medium mt-2">{stats.destinationsCount}</p>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground text-sm">
            <span>Days Planned</span>
            <CalendarDays className="h-4 w-4 text-[#1B9EB2]" />
          </div>
          <p className="font-mono text-3xl font-medium mt-2">{stats.totalDays}</p>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground text-sm">
            <span>Search History</span>
            <History className="h-4 w-4 text-[#1B9EB2]" />
          </div>
          <p className="font-mono text-3xl font-medium mt-2">{stats.searchesCount}</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left: Saved Trips */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Your Trips</h2>
            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Filter by destination or budget..."
                value={tripFilter}
                onChange={(e) => setTripFilter(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          {dataLoading && userTrips.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-[260px] rounded-xl bg-muted animate-pulse"
                />
              ))}
            </div>
          ) : filteredTrips.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {filteredTrips.map((trip) => (
                <div key={trip.id} className="relative group">
                  <UserTripCardItem trip={trip} />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      removeTrip(trip.id);
                    }}
                    title="Delete trip"
                    className="absolute top-5 right-5 z-10 p-2 rounded-full bg-background/85 backdrop-blur-sm border border-border text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border bg-card p-8 text-center space-y-3">
              <p className="text-muted-foreground">
                {tripFilter
                  ? "No trips match your filter."
                  : "No trips planned yet."}
              </p>
              <Link to="/create-trip">
                <Button variant="outline">Create Your First Trip</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Right: Search History + Budget Breakdown */}
        <div className="space-y-6">
          <div className="rounded-xl border bg-card p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-[#1B9EB2]" />
                <h2 className="font-bold text-lg">Search History</h2>
              </div>
              {searchHistory.length > 0 && (
                <button
                  type="button"
                  onClick={clearSearches}
                  className="text-xs text-muted-foreground hover:text-destructive transition"
                >
                  Clear all
                </button>
              )}
            </div>

            {searchHistory.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Destinations you search or generate trips for will be saved here
                for <strong>{user.email}</strong>.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {searchHistory.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-border p-3 flex items-start justify-between gap-2 hover:bg-accent/40 transition-colors"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0" />
                        <p className="text-sm font-medium truncate">
                          {item.label}
                        </p>
                      </div>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {item.searchedAt
                          ? new Date(item.searchedAt).toLocaleString()
                          : "Recent search"}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {item.tripId && (
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/view-trip/${item.tripId}`)
                            }
                            className="text-xs font-medium text-[#1B9EB2] hover:underline"
                          >
                            View Trip
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            navigate("/create-trip", {
                              state: {
                                prefillLocation: item.location || {
                                  label: item.label,
                                  value: null,
                                },
                              },
                            })
                          }
                          className="text-xs font-medium text-[#1B9EB2] hover:underline"
                        >
                          Plan Again
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeSearchItem(item.id)}
                      className="p-1 text-muted-foreground hover:text-destructive shrink-0"
                      title="Remove item"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Budget Mix */}
          <div className="rounded-xl border bg-card p-5 shadow-sm space-y-3">
            <h2 className="font-bold text-lg">Budget Breakdown</h2>
            {["Cheap", "Moderate", "Luxury"].map((tier) => {
              const count = stats.budgetCounts[tier] || 0;
              const pct =
                stats.tripsCount > 0
                  ? Math.round((count / stats.tripsCount) * 100)
                  : 0;
              return (
                <div key={tier} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium">{tier}</span>
                    <span className="font-mono text-muted-foreground">
                      {count} trip{count === 1 ? "" : "s"} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full brand-gradient rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
