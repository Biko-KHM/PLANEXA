import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import UserTripCardItem from "./components/UserTripCardItem";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";

const TRIPS_PER_PAGE = 6;

function MyTrips() {
  const navigate = useNavigate();
  const {
    user,
    userTrips,
    hasMoreTrips,
    loadingMoreTrips,
    loadMoreTrips,
    dataLoading,
    removeTrip,
  } = useAuth();

  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (!user) {
      navigate("/");
    }
  }, [user, navigate]);

  const totalPages = Math.max(1, Math.ceil(userTrips.length / TRIPS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const visibleTrips = useMemo(() => {
    const start = (safePage - 1) * TRIPS_PER_PAGE;
    return userTrips.slice(start, start + TRIPS_PER_PAGE);
  }, [userTrips, safePage]);

  const handleNextPage = async () => {
    if (safePage < totalPages) {
      setCurrentPage(safePage + 1);
      return;
    }
    if (hasMoreTrips && !loadingMoreTrips) {
      await loadMoreTrips();
      setCurrentPage((p) => p + 1);
    }
  };

  if (!user) return null;

  return (
    <div className="px-4 sm:px-5 lg:px-6 pt-4 md:pt-4 pb-10 w-full max-w-[1440px]">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-3xl">My Trips</h2>
          <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
        </div>
        <Link to="/create-trip">
          <Button className="brand-gradient-btn rounded-full">+ Create Trip</Button>
        </Link>
      </div>

      {dataLoading && userTrips.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 mt-10 md:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="h-[220px] w-full bg-muted animate-pulse rounded-xl"
            />
          ))}
        </div>
      ) : visibleTrips.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 mt-10 md:grid-cols-3 gap-5">
            {visibleTrips.map((trip) => (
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

          {(totalPages > 1 || hasMoreTrips) && (
            <div className="mt-8 flex items-center justify-between gap-3 border-t border-border/70 pt-5">
              <p className="font-mono text-xs text-muted-foreground">
                Page {safePage} of {totalPages}
                {hasMoreTrips ? "+" : ""}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="h-9 px-3 rounded-full border border-border bg-card text-xs font-semibold text-foreground hover:border-[#1B9EB2] disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1 transition-colors"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={
                    (safePage >= totalPages && !hasMoreTrips) || loadingMoreTrips
                  }
                  onClick={handleNextPage}
                  className="h-9 px-3.5 rounded-full bg-[#267A88] hover:bg-[#1B9EB2] text-white text-xs font-semibold disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1 transition-colors"
                >
                  <span>{loadingMoreTrips ? "Loading..." : "Next"}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="mt-10 rounded-xl border p-8 text-center">
          <p className="text-muted-foreground mb-4">
            You haven&apos;t created any trips yet.
          </p>
          <Link to="/create-trip">
            <Button>Create Your First Trip</Button>
          </Link>
        </div>
      )}
    </div>
  );
}

export default MyTrips;
